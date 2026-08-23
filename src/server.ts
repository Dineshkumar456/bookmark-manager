import { createYoga, createSchema } from "graphql-yoga";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolvers } from "./graphql/resolvers";

const typeDefs = await readFile(
  new URL("./graphql/schema.graphql", import.meta.url),
  "utf8",
);

const yoga = createYoga({
  schema: createSchema({
    typeDefs,
    resolvers,
  }),
});

const server = createServer(yoga);

server.listen(4000, () => {
  console.log("GraphQL server running at http://localhost:4000/graphql");
});
