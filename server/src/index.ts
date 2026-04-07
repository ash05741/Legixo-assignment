import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";

import { config } from "./config";
import { connectDB } from "./config/db";
import { roleMiddleware } from "./middleware/role";
import { errorHandler } from "./middleware/errorHandler";

import caseRoutes from "./routes/caseRoutes";
import taskRoutes from "./routes/taskRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";

import { typeDefs } from "./graphql/typeDefs";
import { resolvers } from "./graphql/resolvers";

const bootstrap = async () => {
  // Connect to MongoDB
  await connectDB();

  const app = express();

  // Global middleware
  app.use(cors());
  app.use(express.json());
  app.use(roleMiddleware);

  // REST routes
  app.use("/cases", caseRoutes);
  app.use("/", taskRoutes);
  app.use("/dashboard", dashboardRoutes);

  // GraphQL setup
  const apolloServer = new ApolloServer({ typeDefs, resolvers });
  await apolloServer.start();
  app.use(
    "/graphql",
    expressMiddleware(apolloServer, {
      context: async ({ req }: any) => ({ userRole: req.userRole }),
    })
  );

  // Error handler
  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📊 GraphQL at http://localhost:${config.port}/graphql`);
  });
};

bootstrap().catch(console.error);
