import gql from "graphql-tag";

export const typeDefs = gql`
  type DashboardSummary {
    totalCases: Int!
    upcomingHearings: Int!
    pendingTasks: Int!
    completedTasks: Int!
  }

  type Task {
    _id: ID!
    title: String!
    dueDate: String!
    ownerName: String!
    priority: String!
    status: String!
    caseId: ID!
    createdAt: String!
    updatedAt: String!
  }

  type Query {
    dashboardSummary: DashboardSummary!
  }

  type Mutation {
    updateTaskStatus(taskId: ID!, status: String!): Task
  }
`;
