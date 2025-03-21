"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createResponse = void 0;
const createResponse = (success, message, data) => {
    return {
        statusCode: success ? (data ? 200 : 201) : 400,
        success,
        message,
        data: data || null,
    };
};
exports.createResponse = createResponse;
