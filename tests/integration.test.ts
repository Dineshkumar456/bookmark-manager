import { afterAll, test, expect } from "bun:test";
import { prisma } from "../src/lib/prisma";
import { resolvers } from "../src/graphql/resolvers";

test("creates a folder in the real PostgreSQL database", async () => {
  const folderName = `Integration Test ${Date.now()}`;

  const folder = await resolvers.Mutation.createFolder(
    {},
    { name: folderName },
  );

  expect(folder.name).toBe(folderName);

  const savedFolder = await prisma.folder.findUnique({
    where: {
      id: folder.id,
    },
  });

  expect(savedFolder).not.toBeNull();
  expect(savedFolder?.name).toBe(folderName);

  await prisma.folder.delete({
    where: {
      id: folder.id,
    },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
