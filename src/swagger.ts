import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Undangan Digital API',
      version: '1.0.0',
      description: 'REST API untuk aplikasi undangan digital pernikahan',
    },
    servers: [{ url: 'http://localhost:5000', description: 'Development server' }],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Admin: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            username: { type: 'string' },
            email: { type: 'string' },
          },
        },
        WeddingInfo: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            groomName: { type: 'string' },
            brideName: { type: 'string' },
            weddingDate: { type: 'string', format: 'date-time' },
            weddingTime: { type: 'string', nullable: true, example: '10:00' },
            groomStory: { type: 'string' },
            brideStory: { type: 'string' },
            photoUrl: { type: 'string', nullable: true },
          },
        },
        Quotes: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            text: { type: 'string' },
            author: { type: 'string' },
          },
        },
        BankAccount: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            bankName: { type: 'string' },
            accountNumber: { type: 'string' },
            accountName: { type: 'string' },
            notes: { type: 'string', nullable: true },
          },
        },
        TimelineEvent: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            time: { type: 'string' },
            location: { type: 'string' },
            order: { type: 'integer' },
          },
        },
        Gallery: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            imageUrl: { type: 'string' },
            caption: { type: 'string', nullable: true },
            order: { type: 'integer' },
            uploadedAt: { type: 'string', format: 'date-time' },
          },
        },
        VenueInfo: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            venueName: { type: 'string' },
            address: { type: 'string' },
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            mapsLink: { type: 'string' },
          },
        },
        ProtocolInfo: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            dressCode: { type: 'string' },
            giftWishlist: { type: 'object', nullable: true },
            additionalNotes: { type: 'string', nullable: true },
          },
        },
        WeddingComment: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            visitorName: { type: 'string' },
            email: { type: 'string' },
            message: { type: 'string' },
            isApproved: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
