/**
 * return the list of components in the requested order
 * @param   {Variable} data     Variable description
 * @param   {string}   order    order of components
 * @returns {Entity[]}
 */
export default function getComponents( data, order ) {

  const result = [];
  for( const l of order.toLowerCase() ) {
    switch( l ) {

      case 'c':
        result.push( ... data.getContextObjects() );
        break;

      case 'm':
        result.push( data.getMatrix() );
        break;

      case 'o':
        result.push( data.getObjectOfInterest() );
        break;

      case 'p':
        result.push( data.getProperty() );
        break;

      case 's':
        result.push( data.getStatisticalModifier() );
        break;

      default:
        throw new Error( `Unknown order modifier "${l}"` );

    }
  }

  return result. filter( (c) => c );
}
