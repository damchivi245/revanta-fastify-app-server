export const createResponse = <T>(
  success: boolean,
  message: string,
  data?: T
) => {
  return {
    statusCode: success ? (data ? 200 : 201) : 400,
    success,
    message,
    data: data || null,
  };
};
