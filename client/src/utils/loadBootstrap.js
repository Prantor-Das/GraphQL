let bootstrapLoaded = false;

export const loadBootstrap = async () => {
  if (bootstrapLoaded) return;
  
  try {
    await import('bootstrap/dist/js/bootstrap.bundle.min.js');
    bootstrapLoaded = true;
  } catch (error) {
    console.error('Failed to load Bootstrap JS:', error);
  }
};

export default loadBootstrap;