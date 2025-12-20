const Client = require('../models/Client');
const Project = require('../models/Project');

describe('Model Tests', () => {
  describe('Client Model', () => {
    it('should create a client with valid data', async () => {
      const clientData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890'
      };

      const client = new Client(clientData);
      const savedClient = await client.save();

      expect(savedClient._id).toBeDefined();
      expect(savedClient.name).toBe(clientData.name);
      expect(savedClient.email).toBe(clientData.email);
      expect(savedClient.phone).toBe(clientData.phone);
    });

    it('should save client without required fields (mongoose allows this)', async () => {
      const client = new Client({});
      const savedClient = await client.save();
      
      expect(savedClient._id).toBeDefined();
      expect(savedClient.name).toBeUndefined();
    });

    it('should find clients by email', async () => {
      await Client.create({
        name: 'Test User',
        email: 'test@example.com',
        phone: '555-0123'
      });

      const foundClient = await Client.findOne({ email: 'test@example.com' });
      expect(foundClient).toBeTruthy();
      expect(foundClient.name).toBe('Test User');
    });

    it('should update client information', async () => {
      const client = await Client.create({
        name: 'Original Name',
        email: 'original@example.com',
        phone: '555-0000'
      });

      client.name = 'Updated Name';
      client.email = 'updated@example.com';
      const updatedClient = await client.save();

      expect(updatedClient.name).toBe('Updated Name');
      expect(updatedClient.email).toBe('updated@example.com');
    });

    it('should delete a client', async () => {
      const client = await Client.create({
        name: 'Delete Me',
        email: 'delete@example.com',
        phone: '555-9999'
      });

      await Client.findByIdAndDelete(client._id);
      const deletedClient = await Client.findById(client._id);
      
      expect(deletedClient).toBeNull();
    });
  });

  describe('Project Model', () => {
    let client;

    beforeEach(async () => {
      client = await Client.create({
        name: 'Project Owner',
        email: 'owner@example.com',
        phone: '555-0000'
      });
    });

    it('should create a project with valid data', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'A test project',
        status: 'In Progress',
        clientId: client._id
      };

      const project = new Project(projectData);
      const savedProject = await project.save();

      expect(savedProject._id).toBeDefined();
      expect(savedProject.name).toBe(projectData.name);
      expect(savedProject.description).toBe(projectData.description);
      expect(savedProject.status).toBe(projectData.status);
      expect(savedProject.clientId.toString()).toBe(client._id.toString());
    });

    it('should validate status enum values', async () => {
      const project = new Project({
        name: 'Test Project',
        description: 'Test',
        status: 'Invalid Status',
        clientId: client._id
      });

      await expect(project.save()).rejects.toThrow();
    });

    it('should allow valid status enum values', async () => {
      const validStatuses = ['Not Started', 'In Progress', 'Completed'];
      
      for (const status of validStatuses) {
        const project = new Project({
          name: `Project ${status}`,
          description: 'Test',
          status: status,
          clientId: client._id
        });

        const savedProject = await project.save();
        expect(savedProject.status).toBe(status);
      }
    });

    it('should populate client information', async () => {
      const project = await Project.create({
        name: 'Test Project',
        description: 'Test',
        status: 'In Progress',
        clientId: client._id
      });

      const populatedProject = await Project.findById(project._id).populate('clientId');
      
      expect(populatedProject.clientId.name).toBe('Project Owner');
      expect(populatedProject.clientId.email).toBe('owner@example.com');
    });

    it('should find projects by client', async () => {
      await Project.create([
        {
          name: 'Project 1',
          description: 'First project',
          status: 'In Progress',
          clientId: client._id
        },
        {
          name: 'Project 2',
          description: 'Second project',
          status: 'Completed',
          clientId: client._id
        }
      ]);

      const clientProjects = await Project.find({ clientId: client._id }).sort({ name: 1 });
      
      expect(clientProjects).toHaveLength(2);
      expect(clientProjects[0].name).toBe('Project 1');
      expect(clientProjects[1].name).toBe('Project 2');
    });

    it('should update project status', async () => {
      const project = await Project.create({
        name: 'Update Status Project',
        description: 'Test',
        status: 'Not Started',
        clientId: client._id
      });

      project.status = 'Completed';
      const updatedProject = await project.save();

      expect(updatedProject.status).toBe('Completed');
    });

    it('should delete a project', async () => {
      const project = await Project.create({
        name: 'Delete Me',
        description: 'To be deleted',
        status: 'Not Started',
        clientId: client._id
      });

      await Project.findByIdAndDelete(project._id);
      const deletedProject = await Project.findById(project._id);
      
      expect(deletedProject).toBeNull();
    });
  });

  describe('Model Relationships', () => {
    it('should maintain referential integrity', async () => {
      const client = await Client.create({
        name: 'Relationship Test',
        email: 'relationship@example.com',
        phone: '555-0000'
      });

      const project = await Project.create({
        name: 'Related Project',
        description: 'Test relationship',
        status: 'In Progress',
        clientId: client._id
      });

      // Verify the relationship
      const foundProject = await Project.findById(project._id).populate('clientId');
      expect(foundProject.clientId.name).toBe('Relationship Test');

      // Delete client and verify project still exists (no cascade delete at model level)
      await Client.findByIdAndDelete(client._id);
      const orphanedProject = await Project.findById(project._id);
      expect(orphanedProject).toBeTruthy();
      expect(orphanedProject.clientId.toString()).toBe(client._id.toString());
    });
  });
});