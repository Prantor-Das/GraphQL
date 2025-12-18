const { projects, clients } = require('../sampleData');
const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLSchema,
  GraphQLList,
  GraphQLEnumType,
  GraphQLNonNull,
} = require('graphql');

// or we can desctructure from const garaphql = require('graphql');
// here we have already destructured above

// client type
const ClientType = new GraphQLObjectType({
  name: 'Client',
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    email: { type: GraphQLString },
    phone: { type: GraphQLString },
  }),
});

// project status enum (define once)
const ProjectStatusEnum = new GraphQLEnumType({
  name: 'ProjectStatus',
  values: {
    new: { value: 'Not Started' },
    progress: { value: 'In Progress' },
    completed: { value: 'Completed' },
  },
});

// project type
const ProjectType = new GraphQLObjectType({
  name: 'Project',
  fields: () => ({
    id: { type: GraphQLID },
    clientId: { type: GraphQLID },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    status: { type: GraphQLString },
    client: { // adding relationship
      type: ClientType,
      resolve(parent, args) {
        return clients.find(
          (client) => client.id === parent.clientId
        );
      },
    },
  }),
});

// root query
const RootQuery = new GraphQLObjectType({
  name: 'RootQueryType',
  fields: {
    projects: {
      type: new GraphQLList(ProjectType),
      resolve(parent, args) {
        return projects;
      },
    },
    project: {
      type: ProjectType,
      args: { id: { type: GraphQLID } },
      resolve(parent, args) {
        return projects.find(
          (project) => project.id === args.id
        );
      },
    },
    clients: {
      type: new GraphQLList(ClientType),
      resolve(parent, args) {
        return clients;
      },
    },
    client: {
      type: ClientType,
      args: { id: { type: GraphQLID } },
      resolve(parent, args) {
        return clients.find(
          (client) => client.id === args.id
        );
      },
    },
  },
});

// mutations
const Mutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    // add client
    addClient: {
      type: ClientType,
      args: {
        name: { type: new GraphQLNonNull(GraphQLString) },
        email: { type: new GraphQLNonNull(GraphQLString) },
        phone: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve(_, args) {
        const newClient = {
          id: String(clients.length + 1),
          name: args.name,
          email: args.email,
          phone: args.phone,
        };

        clients.push(newClient);
        return newClient;
      },
    },

    // delete client
    deleteClient: {
      type: ClientType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve(_, args) {
        const index = clients.findIndex(
          (client) => client.id === args.id
        );

        if (index === -1) return null;

        const deletedClient = clients[index];

        // remove related projects
        for (let i = projects.length - 1; i >= 0; i--) {
          if (projects[i].clientId === args.id) {
            projects.splice(i, 1);
          }
        }

        clients.splice(index, 1);
        return deletedClient;
      },
    },

    // add project
    addProject: {
      type: ProjectType,
      args: {
        name: { type: new GraphQLNonNull(GraphQLString) },
        description: { type: new GraphQLNonNull(GraphQLString) },
        status: {
          type: ProjectStatusEnum,
          defaultValue: 'Not Started',
        },
        clientId: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve(_, args) {
        const newProject = {
          id: String(projects.length + 1),
          name: args.name,
          description: args.description,
          status: args.status,
          clientId: args.clientId,
        };

        projects.push(newProject);
        return newProject;
      },
    },

    // delete project
    deleteProject: {
      type: ProjectType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve(_, args) {
        const index = projects.findIndex(
          (project) => project.id === args.id
        );

        if (index === -1) return null;

        const deletedProject = projects[index];
        projects.splice(index, 1);

        return deletedProject;
      },
    },

    // update project
    updateProject: {
      type: ProjectType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        name: { type: GraphQLString },
        description: { type: GraphQLString },
        status: { type: ProjectStatusEnum },
      },
      resolve(_, args) {
        const project = projects.find(
          (project) => project.id === args.id
        );

        if (!project) return null;

        if (args.name !== undefined) project.name = args.name;
        if (args.description !== undefined)
          project.description = args.description;
        if (args.status !== undefined) project.status = args.status;

        return project;
      },
    },
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
