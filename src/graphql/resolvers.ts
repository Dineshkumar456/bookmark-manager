import { GraphQLError } from "graphql";
import { prisma } from "../lib/prisma";
import { parseId } from "../lib/validation";

export const resolvers = {
    //   lets  start querry.....
  Query: {
    
   folders: () => {
  return prisma.folder.findMany({
    orderBy: {
      createdAt: "asc",
    },
    include: {
      bookmarks: true,
    },
  });
},

 folder: (_parent: unknown, args: { id: string }) => {
  return prisma.folder.findUnique({
    where: {
      id: parseId(args.id, "id"),
    },
    include: {
      bookmarks: true,
    },
  });
},
   

     bookmarks: async (
      _parent: unknown,
      args: {
        folderId?: string;
        search?: string;
        take?: number;
        cursor?: string;
      },
    ) => {
      const take = args.take ?? 10;

        if (take <= 0) {
           throw new GraphQLError("take must be greater than 0");
            }

      const bookmarks = await prisma.bookmark.findMany({
        where: {
          ...(args.folderId
            ? {
               folderId: parseId(args.folderId, "folderId"),
              }
            : {}),
          ...(args.search
            ? {
                title: {
                  contains: args.search,
                  mode: "insensitive",
                },
              }
            : {}),
        },
        ...(args.cursor
          ? {
              cursor: {
                id: parseId(args.cursor, "cursor"),
              },
              skip: 1,
            }
          : {}),
        take: take + 1,
        orderBy: {
          id: "asc",
        },
      });

      const hasNextPage = bookmarks.length > take;
      const items = hasNextPage ? bookmarks.slice(0, take) : bookmarks;

      return {
        items,
        nextCursor: hasNextPage
          ? String(items[items.length - 1]?.id)
          : null,
      };
    },


  },

    //   lets  start mutations

    Mutation: {

        // create folder

    createFolder: async (                                                 
      _parent: unknown,
      args: { name: string },
    ) => {
      const name = args.name.trim();

      if (name.length === 0) {
            throw new GraphQLError("Folder name cannot be empty");
           }

      return prisma.folder.create({
        data: {
          name,
        },
      });
    },

//    create  bookmark

        createBookmark: async (
      _parent: unknown,
      args: {
        title: string;
        url: string;
        tags?: string[];
        folderId: string;
      },
    ) => {
      const title = args.title.trim();

      if (title.length === 0) {
           throw new GraphQLError("Bookmark title cannot be empty");
        }

      let parsedUrl: URL;

      try {
        parsedUrl = new URL(args.url);
      } catch {
        throw new GraphQLError("Bookmark URL is invalid");
      }

      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
            throw new GraphQLError("Bookmark URL must use http or https");
           }

      const folderId = parseId(args.folderId, "folderId");

      const folder = await prisma.folder.findUnique({
        where: {
          id: folderId,
        },
      });

      if (!folder) {
         throw new GraphQLError("Folder not found");
        }

      return prisma.bookmark.create({
        data: {
          title,
          url: parsedUrl.toString(),
          tags: args.tags ?? [],
          folderId,
        },
      });
    },

    //  update bookmarks

        updateBookmark: async (
      _parent: unknown,
      args: {
        id: string;
        title?: string;
        url?: string;
        tags?: string[];
      },
    ) => {
      const id = parseId(args.id, "id");

      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          id,
        },
      });

     if (!existingBookmark) {
         throw new GraphQLError("Bookmark not found");
         }

      const data: {
        title?: string;
        url?: string;
        tags?: string[];
      } = {};

      if (args.title !== undefined) {
        const title = args.title.trim();

        if (title.length === 0) {
            throw new GraphQLError("Bookmark title cannot be empty");
           }

        data.title = title;
      }

      if (args.url !== undefined) {
        let parsedUrl: URL;

        try {
          parsedUrl = new URL(args.url);
        } catch {
          throw new GraphQLError("Bookmark URL is invalid");
        }

        if (
          parsedUrl.protocol !== "http:" &&
          parsedUrl.protocol !== "https:"
        ) {
          throw new GraphQLError("Bookmark URL must use http or https");
        }

        data.url = parsedUrl.toString();
      }

      if (args.tags !== undefined) {
        data.tags = args.tags;
      }

      return prisma.bookmark.update({
        where: {
          id,
        },
        data,
      });
    },

    // lets delete bookmark

        deleteBookmark: async (
      _parent: unknown,
      args: { id: string },
    ) => {
      const id = parseId(args.id, "id");

      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          id,
        },
      });

      if (!existingBookmark) {
         throw new GraphQLError("Bookmark not found");
      }

      await prisma.bookmark.delete({
        where: {
          id,
        },
      });

      return true;
    },

    // lets start move bookarks

        moveBookmark: async (
      _parent: unknown,
      args: {
        id: string;
        folderId: string;
      },
    ) => {
      const id = parseId(args.id, "id");
      const folderId = parseId(args.folderId, "folderId");

      const bookmark = await prisma.bookmark.findUnique({
        where: {
          id,
        },
      });

      if (!bookmark) {
         throw new GraphQLError("Bookmark not found");
      }

      const folder = await prisma.folder.findUnique({
        where: {
          id: folderId,
        },
      });

      if (!folder) {
       throw new GraphQLError("Folder not found");
      }

      return prisma.bookmark.update({
        where: {
          id,
        },
        data: {
          folderId,
        },
        include: {
           folder: true,
         },
      });
    },

  },


};

