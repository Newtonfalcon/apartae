export const imageKitClientConfig = {
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT,
};

export const isImageKitClientConfigured = Boolean(
  imageKitClientConfig.publicKey && imageKitClientConfig.urlEndpoint
);
