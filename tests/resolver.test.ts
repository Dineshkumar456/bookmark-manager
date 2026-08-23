import { beforeEach, describe, expect, mock, test } from "bun:test";

const folderCreateMock = mock(() =>
  Promise.resolve({
    id: 10,
    name: "Learning",
    createdAt: new Date(),
  }),
);

const folderFindUniqueMock = mock(() =>
  Promise.resolve({
    id: 1,
    name: "Learning",
    createdAt: new Date(),
  }),
);

const bookmarkCreateMock = mock(() =>
  Promise.resolve({
    id: 20,
    title: "React Docs",
    url: "https://react.dev/",
    tags: ["react", "javascript"],
    folderId: 1,
    createdAt: new Date(),
  }),
);

mock.module("../src/lib/prisma", () => ({
  prisma: {
    folder: {
      create: folderCreateMock,
      findUnique: folderFindUniqueMock,
    },
    bookmark: {
      create: bookmarkCreateMock,
    },
  },
}));

const { resolvers } = await import("../src/graphql/resolvers");

describe("createFolder resolver", () => {
  beforeEach(() => {
    folderCreateMock.mockClear();
  });

  test("creates a folder with a trimmed name", async () => {
    const result = await resolvers.Mutation.createFolder(
      {},
      { name: "  Learning  " },
    );

    expect(folderCreateMock).toHaveBeenCalledWith({
      data: {
        name: "Learning",
      },
    });

    expect(result).toEqual({
      id: 10,
      name: "Learning",
      createdAt: expect.any(Date),
    });
  });

  test("rejects an empty folder name", async () => {
    await expect(
      resolvers.Mutation.createFolder({}, { name: "   " }),
    ).rejects.toThrow("Folder name cannot be empty");

    expect(folderCreateMock).not.toHaveBeenCalled();
  });
});

describe("createBookmark resolver", () => {
  beforeEach(() => {
    folderFindUniqueMock.mockClear();
    bookmarkCreateMock.mockClear();
  });

  test("creates a bookmark with valid data", async () => {
    const result = await resolvers.Mutation.createBookmark(
      {},
      {
        title: "  React Docs  ",
        url: "https://react.dev",
        tags: ["react", "javascript"],
        folderId: "1",
      },
    );

    expect(folderFindUniqueMock).toHaveBeenCalledWith({
      where: {
        id: 1,
      },
    });

    expect(bookmarkCreateMock).toHaveBeenCalledWith({
      data: {
        title: "React Docs",
        url: "https://react.dev/",
        tags: ["react", "javascript"],
        folderId: 1,
      },
    });

    expect(result).toEqual({
      id: 20,
      title: "React Docs",
      url: "https://react.dev/",
      tags: ["react", "javascript"],
      folderId: 1,
      createdAt: expect.any(Date),
    });
  });

  test("rejects an empty bookmark title", async () => {
    await expect(
      resolvers.Mutation.createBookmark(
        {},
        {
          title: "   ",
          url: "https://example.com",
          folderId: "1",
        },
      ),
    ).rejects.toThrow("Bookmark title cannot be empty");

    expect(folderFindUniqueMock).not.toHaveBeenCalled();
    expect(bookmarkCreateMock).not.toHaveBeenCalled();
  });

  test("rejects an invalid bookmark URL", async () => {
    await expect(
      resolvers.Mutation.createBookmark(
        {},
        {
          title: "Example",
          url: "not-a-url",
          folderId: "1",
        },
      ),
    ).rejects.toThrow("Bookmark URL is invalid");

    expect(folderFindUniqueMock).not.toHaveBeenCalled();
    expect(bookmarkCreateMock).not.toHaveBeenCalled();
  });
});
