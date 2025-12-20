const request = require('supertest');
const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const schema = require('../schema/schema');
const Client = require('../models/Client');
const Project = require('../models/Project');

const app = express();
app.use('/graphql', createHandler({ schema }));

describe('GraphQL Schema Tests', () => {
  describe('Client Queries', () => {
    beforeEach(async () => {
      await Client.create([
        { name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
        { name: 'Jane Smith', email: 'jane@example.com', phone: '098-765-4321' },
      ]);
    });

    it('should fetch all clients', async () => {
      const query = `
        query {
          clients {
            id
            name
            email
            phone
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.clients).toHaveLength(2);
      
      // Sort clients by name to ensure consistent order
      const clients = response.body.data.clients.sort((a, b) => a.name.localeCompare(b.name));
      expect(clients[1]).toHaveProperty('name', 'John Doe'); // J comes after J
      expect(clients[0]).toHaveProperty('name', 'Jane Smith');
    });

    it('should fetch a single client by id', async () => {
      const client = await Client.findOne({ name: 'John Doe' });
      
      const query = `
        query {
          client(id: "${client._id}") {
            id
            name
            email
            phone
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.client).toHaveProperty('name', 'John Doe');
      expect(response.body.data.client).toHaveProperty('email', 'john@example.com');
    });

    it('should return null for non-existent client', async () => {
      const query = `
        query {
          client(id: "507f1f77bcf86cd799439011") {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.client).toBeNull();
    });
  });

  describe('Client Mutations', () => {
    it('should add a new client', async () => {
      const mutation = `
        mutation {
          addClient(name: "Test User", email: "test@example.com", phone: "555-0123") {
            id
            name
            email
            phone
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.addClient).toHaveProperty('name', 'Test User');
      expect(response.body.data.addClient).toHaveProperty('email', 'test@example.com');
      expect(response.body.data.addClient).toHaveProperty('phone', '555-0123');

      // Verify client was saved to database
      const savedClient = await Client.findById(response.body.data.addClient.id);
      expect(savedClient).toBeTruthy();
      expect(savedClient.name).toBe('Test User');
    });

    it('should delete a client and associated projects', async () => {
      const client = await Client.create({
        name: 'Delete Me',
        email: 'delete@example.com',
        phone: '555-9999'
      });

      const project = await Project.create({
        name: 'Test Project',
        description: 'Test Description',
        status: 'In Progress',
        clientId: client._id
      });

      const mutation = `
        mutation {
          deleteClient(id: "${client._id}") {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.deleteClient).toHaveProperty('name', 'Delete Me');

      // Verify client was deleted
      const deletedClient = await Client.findById(client._id);
      expect(deletedClient).toBeNull();

      // Verify associated project was deleted
      const deletedProject = await Project.findById(project._id);
      expect(deletedProject).toBeNull();
    });

    it('should handle deleting non-existent client', async () => {
      const mutation = `
        mutation {
          deleteClient(id: "507f1f77bcf86cd799439011") {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.deleteClient).toBeNull();
    });
  });

  describe('Project Queries', () => {
    let client;

    beforeEach(async () => {
      client = await Client.create({
        name: 'Project Owner',
        email: 'owner@example.com',
        phone: '555-0000'
      });

      await Project.create([
        {
          name: 'Website Redesign',
          description: 'Redesign company website',
          status: 'In Progress',
          clientId: client._id
        },
        {
          name: 'Mobile App',
          description: 'Build mobile application',
          status: 'Not Started',
          clientId: client._id
        }
      ]);
    });

    it('should fetch all projects with client info', async () => {
      const query = `
        query {
          projects {
            id
            name
            description
            status
            client {
              name
              email
            }
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.projects).toHaveLength(2);
      
      // Sort projects by name to ensure consistent order
      const projects = response.body.data.projects.sort((a, b) => a.name.localeCompare(b.name));
      expect(projects[1]).toHaveProperty('name', 'Website Redesign'); // W comes after M
      expect(projects[1].client).toHaveProperty('name', 'Project Owner');
    });

    it('should fetch a single project by id', async () => {
      const project = await Project.findOne({ name: 'Website Redesign' });
      
      const query = `
        query {
          project(id: "${project._id}") {
            id
            name
            description
            status
            client {
              name
              email
            }
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.project).toHaveProperty('name', 'Website Redesign');
      expect(response.body.data.project.client).toHaveProperty('name', 'Project Owner');
    });
  });

  describe('Project Mutations', () => {
    let client;

    beforeEach(async () => {
      client = await Client.create({
        name: 'Project Client',
        email: 'client@example.com',
        phone: '555-1111'
      });
    });

    it('should add a new project', async () => {
      const mutation = `
        mutation {
          addProject(
            name: "New Project"
            description: "Project description"
            status: progress
            clientId: "${client._id}"
          ) {
            id
            name
            description
            status
            client {
              name
            }
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.addProject).toHaveProperty('name', 'New Project');
      expect(response.body.data.addProject).toHaveProperty('status', 'In Progress');
      expect(response.body.data.addProject.client).toHaveProperty('name', 'Project Client');

      // Verify project was saved to database
      const savedProject = await Project.findById(response.body.data.addProject.id);
      expect(savedProject).toBeTruthy();
    });

    it('should update a project', async () => {
      const project = await Project.create({
        name: 'Update Me',
        description: 'Old description',
        status: 'Not Started',
        clientId: client._id
      });

      const mutation = `
        mutation {
          updateProject(
            id: "${project._id}"
            name: "Updated Project"
            description: "New description"
            status: completed
          ) {
            id
            name
            description
            status
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.updateProject).toHaveProperty('name', 'Updated Project');
      expect(response.body.data.updateProject).toHaveProperty('description', 'New description');
      expect(response.body.data.updateProject).toHaveProperty('status', 'Completed');

      // Verify project was updated in database
      const updatedProject = await Project.findById(project._id);
      expect(updatedProject.name).toBe('Updated Project');
    });

    it('should delete a project', async () => {
      const project = await Project.create({
        name: 'Delete Me',
        description: 'To be deleted',
        status: 'Not Started',
        clientId: client._id
      });

      const mutation = `
        mutation {
          deleteProject(id: "${project._id}") {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.deleteProject).toHaveProperty('name', 'Delete Me');

      // Verify project was deleted
      const deletedProject = await Project.findById(project._id);
      expect(deletedProject).toBeNull();
    });

    it('should handle updating non-existent project', async () => {
      const mutation = `
        mutation {
          updateProject(
            id: "507f1f77bcf86cd799439011"
            name: "Non-existent"
          ) {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation })
        .expect(200);

      expect(response.body.data.updateProject).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid GraphQL syntax', async () => {
      const invalidQuery = `
        query {
          clients {
            id
            name
            // missing closing brace
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: invalidQuery });

      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain('Syntax Error');
    });

    it('should handle missing required fields', async () => {
      const mutation = `
        mutation {
          addClient(name: "Test") {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation });

      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain('email');
    });

    it('should handle invalid enum values', async () => {
      const client = await Client.create({
        name: 'Test Client',
        email: 'test@example.com',
        phone: '555-0000'
      });

      const mutation = `
        mutation {
          addProject(
            name: "Test Project"
            description: "Test"
            status: invalid_status
            clientId: "${client._id}"
          ) {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: mutation });

      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain('invalid_status');
    });
  });
});