import { VALID_ASYMMETRIC_SYSTEM_PROPERTIES } from '../../model/models';

// lookup for properties
// slight performance increase
const PROP_INDICES = {};
for( let i=0; i<VALID_ASYMMETRIC_SYSTEM_PROPERTIES.length; i++ ) {
  PROP_INDICES[ VALID_ASYMMETRIC_SYSTEM_PROPERTIES[i] ] = i;
}

/**
 * return a list of keys in their predefined order
 *
 * @param {Record<string, Entity[]>} comps
 */
export default function getOrderedKeys( comps ) {

  // get the keys
  const keys = Object.keys( comps );

  // sort
  keys.sort( (a,b) => PROP_INDICES[ a ] - PROP_INDICES[ b ] );

  // done
  return keys;

}
