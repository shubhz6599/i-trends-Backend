export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "iTrendss E-Commerce API",
    version: "1.0.0",
  },
  servers: [
    { url: "/api", description: "Current API aliases" },
    { url: "/api/v1", description: "Versioned API aliases" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  paths: {
    "/auth/login": {
      post: {
        summary: "Authenticate a user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                  adminCode: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Existing login response is preserved" },
          "400": { description: "Invalid credentials or validation failure" },
        },
      },
    },
    "/auth/user": {
      get: {
        security: [{ bearerAuth: [] }],
        summary: "Get authenticated user",
        responses: { "200": { description: "Existing user response" } },
      },
    },
    "/user/cart": {
      get: {
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Existing cart response" } },
      },
      post: {
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Existing cart response" } },
      },
      delete: {
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Existing cart response" } },
      },
    },
    "/user/order": {
      post: {
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Existing order response" } },
      },
    },
  },
};
