import swaggerJsDoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Quora Clone API",
      version: "1.0.0",
      description: "API Documentation for Quora Clone Project"
    }
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);
export default swaggerSpec;
