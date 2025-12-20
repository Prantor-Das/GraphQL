import { describe, it, expect } from 'vitest';

describe('Utility Functions', () => {
  describe('GraphQL Query Helpers', () => {
    it('builds client query variables', () => {
      const buildClientVariables = (name, email, phone) => ({
        name: name?.trim(),
        email: email?.trim(),
        phone: phone?.trim()
      });

      const result = buildClientVariables('John Doe', 'john@example.com', '123-456-7890');
      expect(result).toEqual({
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890'
      });
    });

    it('builds project query variables', () => {
      const buildProjectVariables = (name, description, status, clientId) => ({
        name: name?.trim(),
        description: description?.trim(),
        status,
        clientId
      });

      const result = buildProjectVariables('Test Project', 'Description', 'progress', '123');
      expect(result).toEqual({
        name: 'Test Project',
        description: 'Description',
        status: 'progress',
        clientId: '123'
      });
    });
  });

  describe('Data Validation', () => {
    it('validates client data', () => {
      const validateClient = (client) => {
        const errors = [];
        if (!client.name?.trim()) errors.push('Name is required');
        if (!client.email?.trim()) errors.push('Email is required');
        if (!client.phone?.trim()) errors.push('Phone is required');
        
        if (client.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) {
          errors.push('Invalid email format');
        }
        
        return errors;
      };

      expect(validateClient({ name: 'John', email: 'john@example.com', phone: '123' })).toEqual([]);
      expect(validateClient({ name: '', email: '', phone: '' })).toEqual([
        'Name is required',
        'Email is required',
        'Phone is required'
      ]);
      expect(validateClient({ name: 'John', email: 'invalid', phone: '123' })).toEqual([
        'Invalid email format'
      ]);
    });

    it('validates project data', () => {
      const validateProject = (project) => {
        const errors = [];
        if (!project.name?.trim()) errors.push('Name is required');
        if (!project.description?.trim()) errors.push('Description is required');
        if (!project.clientId) errors.push('Client is required');
        
        return errors;
      };

      expect(validateProject({ 
        name: 'Project', 
        description: 'Description', 
        clientId: '123' 
      })).toEqual([]);
      
      expect(validateProject({ name: '', description: '', clientId: null })).toEqual([
        'Name is required',
        'Description is required',
        'Client is required'
      ]);
    });
  });

  describe('Array Helpers', () => {
    it('filters clients by search term', () => {
      const clients = [
        { id: '1', name: 'John Doe', email: 'john@example.com' },
        { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
        { id: '3', name: 'Bob Johnson', email: 'bob@test.com' }
      ];

      const filterClients = (clients, searchTerm) => {
        if (!searchTerm) return clients;
        const term = searchTerm.toLowerCase();
        return clients.filter(client => 
          client.name.toLowerCase().includes(term) ||
          client.email.toLowerCase().includes(term)
        );
      };

      expect(filterClients(clients, 'john')).toHaveLength(2);
      expect(filterClients(clients, 'example')).toHaveLength(2);
      expect(filterClients(clients, 'test')).toHaveLength(1);
      expect(filterClients(clients, '')).toHaveLength(3);
    });

    it('sorts projects by status', () => {
      const projects = [
        { id: '1', name: 'Project A', status: 'Completed' },
        { id: '2', name: 'Project B', status: 'Not Started' },
        { id: '3', name: 'Project C', status: 'In Progress' }
      ];

      const sortByStatus = (projects) => {
        const statusOrder = { 'Not Started': 1, 'In Progress': 2, 'Completed': 3 };
        return [...projects].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
      };

      const sorted = sortByStatus(projects);
      expect(sorted[0].status).toBe('Not Started');
      expect(sorted[1].status).toBe('In Progress');
      expect(sorted[2].status).toBe('Completed');
    });
  });

  describe('Error Handling', () => {
    it('handles GraphQL errors', () => {
      const handleGraphQLError = (error) => {
        if (error.networkError) {
          return 'Network error occurred';
        }
        if (error.graphQLErrors?.length > 0) {
          return error.graphQLErrors[0].message;
        }
        return 'An unknown error occurred';
      };

      expect(handleGraphQLError({ networkError: true })).toBe('Network error occurred');
      expect(handleGraphQLError({ 
        graphQLErrors: [{ message: 'Field error' }] 
      })).toBe('Field error');
      expect(handleGraphQLError({})).toBe('An unknown error occurred');
    });

    it('handles form submission errors', () => {
      const handleSubmissionError = (error) => {
        if (error.message?.includes('validation')) {
          return 'Please check your input and try again';
        }
        if (error.message?.includes('network')) {
          return 'Please check your connection and try again';
        }
        return 'Something went wrong. Please try again.';
      };

      expect(handleSubmissionError({ message: 'validation failed' }))
        .toBe('Please check your input and try again');
      expect(handleSubmissionError({ message: 'network timeout' }))
        .toBe('Please check your connection and try again');
      expect(handleSubmissionError({ message: 'unknown error' }))
        .toBe('Something went wrong. Please try again.');
    });
  });
});