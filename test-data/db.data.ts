/** SQL used by DB tests. Always parameterised ($1, $2 ...). */
export const DbQueries = {
  articleByTitle: 'SELECT id, title FROM articles WHERE title = $1',
};
