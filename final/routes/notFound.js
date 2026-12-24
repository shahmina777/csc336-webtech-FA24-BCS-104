// Shows the styled "Product not found" page with status 404
module.exports = (res) => {
  res.status(404).render('error', {
    title: 'Product not found',
    message: 'The product you are looking for does not exist.',
  });
};
