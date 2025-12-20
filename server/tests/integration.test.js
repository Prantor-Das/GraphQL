const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app'); // We'll need to create this
const Client = require('../models/Client');
const Project = require('../models/Project');

describe('Integration Tests', () => {
  describe('Full Workflow Tests', () => {
    it('should handle complete client and project lifecycle', async () => {
      // 1. Create a client
      const createClientMutation = `
        mutation {
          addClient(name: "Integration Test Client", email: "integration@test.com", phone: "555-0000") {
            id
            name
            email
            phone
          }
        }
      `;

      const clientResponse = await request(app)
        .post('/graphql')
        .send({ query: createClientMutation })
        .expect(200);

      const clientId = clientResponse.body.data.addClient.id;
      expect(clientResponse.body.data.addClient.name).toBe('Integration Test Client');

      // 2. Create projects for the client
      const createProjectMutation = `
        mutation {
          addProject(
            name: "Integration Project 1"
            description: "First integration project"
            status: new
            clientId: "${clientId}"
          ) {
            id
            name
            status
            client {
              name
            }
          }
        }
      `;

      const projectResponse = await request(app)
        .post('/graphql')
        .send({ query: createProjectMutation })
        .expect(200);

      const projectId = projectResponse.body.data.addProject.id;
      expect(projectResponse.body.data.addProject.client.name).toBe('Integration Test Client');

      // 3. Update project status
      const updateProjectMutation = `
        mutation {
          updateProject(
            id: "${projectId}"
            status: progress
          ) {
            id
            status
          }
        }
      `;

      const updateResponse = await request(app)
        .post('/graphql')
        .send({ query: updateProjectMutation })
        .expect(200);

      expect(updateResponse.body.data.updateProject.status).toBe('In Progress');

      // 4. Query all data
      const getAllQuery = `
        query {
          clients {
            id
            name
            email
          }
          projects {
            id
            name
            status
            client {
              name
            }
          }
        }
      `;

      const getAllResponse = await request(app)
        .post('/graphql')
        .send({ query: getAllQuery })
        .expect(200);

      expect(getAllResponse.body.data.clients).toHaveLength(1);
      expect(getAllResponse.body.data.projects).toHaveLength(1);
      expect(getAllResponse.body.data.projects[0].status).toBe('In Progress');

      // 5. Delete client (should also delete projects)
      const deleteClientMutation = `
        mutation {
          deleteClient(id: "${clientId}") {
            id
            name
          }
        }
      `;

      const deleteResponse = await request(app)
        .post('/graphql')
        .send({ query: deleteClientMutation })
        .expect(200);

      expect(deleteResponse.body.data.deleteClient.name).toBe('Integration Test Client');

      // 6. Verify everything is deleted
      const finalQuery = `
        query {
          clients {
            id
          }
          projects {
            id
          }
        }
      `;

      const finalResponse = await request(app)
        .post('/graphql')
        .send({ query: finalQuery })
        .expect(200);

      expect(finalResponse.body.data.clients).toHaveLength(0);
      expect(finalResponse.body.data.projects).toHaveLength(0);
    });

    it('should handle concurrent operations', async () => {
      // Create multiple clients concurrently
      const clientPromises = Array.from({ length: 5 }, (_, i) => {
        const mutation = `
          mutation {
            addClient(
              name: "Concurrent Client ${i}"
              email: "concurrent${i}@test.com"
              phone: "555-000${i}"
            ) {
              id
              name
            }
          }
        `;
        return request(app).post('/graphql').send({ query: mutation });
      });

      const clientResponses = await Promise.all(clientPromises);
      
      // Verify all clients were created
      clientResponses.forEach((response, i) => {
        expect(response.status).toBe(200);
        expect(response.body.data.addClient.name).toBe(`Concurrent Client ${i}`);
      });

      // Verify in database
      const clientCount = await Client.countDocuments();
      expect(clientCount).toBe(5);
    });

    it('should handle large data sets', async () => {
      // Create a client
      const client = await Client.create({
        name: 'Bulk Test Client',
        email: 'bulk@test.com',
        phone: '555-0000'
      });

      // Create many projects
      const projects = Array.from({ length: 50 }, (_, i) => ({
        name: `Bulk Project ${i}`,
        description: `Description for project ${i}`,
        status: i % 3 === 0 ? 'Not Started' : i % 3 === 1 ? 'In Progress' : 'Completed',
        clientId: client._id
      }));

      await Project.insertMany(projects);

      // Query all projects
      const query = `
        query {
          projects {
            id
            name
            status
            client {
              name
            }
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      expect(response.body.data.projects).toHaveLength(50);
      expect(response.body.data.projects[0].client.name).toBe('Bulk Test Client');
    });
  });

  describe('Error Scenarios', () => {
    it('should handle database connection errors gracefully', async () => {
      // Temporarily close the connection
      await mongoose.connection.close();

      const query = `
        query {
          clients {
            id
            name
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query });

      expect(response.body.errors).toBeDefined();
      
      // Reconnect for other tests
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
    });

    it('should handle malformed requests', async () => {
      const response = await request(app)
        .post('/graphql')
        .send({ invalidField: 'invalid' });

      expect(response.status).toBe(400);
    });

    it('should handle very large queries', async () => {
      // Create a query that will cause a GraphQL parsing error
      const largeQuery = `
        query {
          clients {
            id
            name
            invalidField
          }
        }
      `;

      const response = await request(app)
        .post('/graphql')
        .send({ query: largeQuery });

      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].message).toContain('Cannot query field "invalidField"');
    });
  });

  describe('Performance Tests', () => {
    beforeEach(async () => {
      // Create test data
      const client = await Client.create({
        name: 'Performance Test Client',
        email: 'perf@test.com',
        phone: '555-0000'
      });

      const projects = Array.from({ length: 100 }, (_, i) => ({
        name: `Performance Project ${i}`,
        description: `Description ${i}`,
        status: 'In Progress',
        clientId: client._id
      }));

      await Project.insertMany(projects);
    });

    it('should handle queries within reasonable time', async () => {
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

      const startTime = Date.now();
      
      const response = await request(app)
        .post('/graphql')
        .send({ query })
        .expect(200);

      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(response.body.data.projects).toHaveLength(100);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should handle multiple concurrent queries', async () => {
      const query = `
        query {
          projects {
            id
            name
            client {
              name
            }
          }
        }
      `;

      const promises = Array.from({ length: 10 }, () =>
        request(app).post('/graphql').send({ query })
      );

      const startTime = Date.now();
      const responses = await Promise.all(promises);
      const endTime = Date.now();
      const duration = endTime - startTime;

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.data.projects).toHaveLength(100);
      });

      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    });
  });
});