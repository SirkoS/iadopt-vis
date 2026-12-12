/**
 * generic tests for all layout algorithms
 */
import { assert, describe, test, inject } from 'vitest';

import { Entity } from '../src/model/models.js';
import extract from '../src/lib/extract.js';
import { VALID_ASYMMETRIC_SYSTEM_PROPERTY_PAIRS, VALID_ASYMMETRIC_SYSTEM_PROPERTIES } from '../src/model/models.js';


// get fixtures
const turtles = inject( 'ttl' );

// list of layout algorithms
const ALGOS = [
  // 'createHorLayout',
  'createVerLayout'
];

for( const algo of ALGOS ) {
  describe( algo, async () => {

    // load algorithm
    const createLayout = (await import( `../src/lib/${algo}.js` )).default;

    for await (const [ file, ttl ] of Object.entries( turtles ) ) {

      test( `property-based tests for ${file}`, async () => {

        // parse and layout
        const variables = await extract( ttl );
        const layout = await createLayout( variables[0] );

        // preconditions
        assert.isArray( variables, 'should return a list of Variables' );
        assert.equal( variables.length, 1, 'should return exactly one Variable' );

        // make sure no boxes are overlapping
        for( const boxA of layout.boxes ) {

          // all coordinates should be numbers
          assert.isFinite( boxA.x, 'should have a number for x-coordinate' );
          assert.isFinite( boxA.y, 'should have a number for y-coordinate' );
          assert.isFinite( boxA.width, 'should have a number for width' );
          assert.isFinite( boxA.height, 'should have a number for height' );
          assert.isFinite( boxA.descSeparator, 'should have a number for descSeparator' );
          for( const t of boxA.texts ){
            assert.isFinite( t.x, 'should have a number for x-coordinate of all text' );
            assert.isFinite( t.y, 'should have a number for y-coordinate of all text' );
          }

          for( const boxB of layout.boxes ) {

            // skip self-references
            if( boxA == boxB ) {
              continue;
            }

            // overlap
            assert.notOk( contains( boxA, boxB ), `should not contain overlapping boxes: ${boxA.comp.getRole()} ("${boxA.comp.getLabel()}") within ${boxB.comp.getRole()} ("${boxB.comp.getLabel()}")` );
            assert.notOk( contains( boxB, boxA ), `should not contain overlapping boxes: ${boxB.comp.getRole()} ("${boxB.comp.getLabel()}") within ${boxA.comp.getRole()} ("${boxA.comp.getLabel()}")` );

          }
        }

        // for all AsymmetricSystems, keep order of properties
        const asymArrows = layout.arrows.filter( (a) => VALID_ASYMMETRIC_SYSTEM_PROPERTIES.includes( a.text ) );
        if( asymArrows.length > 0 ) {

          // sanity check
          assert.ok( asymArrows.length % 2 == 0, 'should contain pairs of asymmetric properties' );

          // sort by coordinates, so we have them in proper pairs
          asymArrows.sort( (a,b) => (a.y - b.y) || (a.x - b.x) );
          for( let i=0; i<asymArrows.length; i+=2 ) {

            // find property pair
            const propPair = VALID_ASYMMETRIC_SYSTEM_PROPERTY_PAIRS.find( (pair) => pair.includes( asymArrows[i].text ) );

            // check proper order
            assert.equal( propPair.findIndex( (el) => el == asymArrows[i].text ),   0, 'should have the correct property in first position' );
            assert.equal( propPair.findIndex( (el) => el == asymArrows[i+1].text ), 1, 'should have the correct property in second position' );

          }

        }

        // hasConstraint arrows do not cross (constraint) boxes
        // shortcut: arrow tips for hasConstraint arrows are pointing upwards
        const hasConstraintArrowTips = layout.arrows.filter( (a) => (a.type == 'hasConstraint') && !a.hideHead && (a.path.length == 2));
        for( const arrowTip of hasConstraintArrowTips ) {
        // arrow tips are attached to a path's last two elements
        // arrow is from second-to-last to last
        // so, second-to-last y-value has to be larger than last y-value
        // or both have to be equal (horizontal arrow)
          assert.isAtLeast( arrowTip.path.at(-2).y, arrowTip.path.at(-1).y, 'should have hasConstraint arrow tips pointing upwards' );
        }


      }, 5_000 );
    }
  });

}



// XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX Helper XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX */


/**
 * check if two given boxes overlap
 *
 * @param {import('../src/lib/createLayout.js').Box} boxA
 * @param {import('../src/lib/createLayout.js').Box} boxB
 * @returns
 */
function contains( boxA, boxB ) {

  // get effective coordinates (accounting also for transformation)
  const xA = boxA.x + (boxA.transform ? boxA.transform.x : 0);
  const yA = boxA.y + (boxA.transform ? boxA.transform.y : 0);
  const xB = boxB.x + (boxB.transform ? boxB.transform.x : 0);
  const yB = boxB.y + (boxB.transform ? boxB.transform.y : 0);

  return (
    // upper left corner in the box
    (
      (xA >= xB) && (xA <= xB + boxB.width)
      && (yA >= yB) && (yA <= yB + boxB.height)
    )
    ||
    // lower right corner in the box
    (
      (xA + boxA.width >= xB) && (xA + boxA.width <= xB + boxB.width)
      && (yA + boxA.height >= yB) && (yA + boxA.height <= yB + boxB.height)
    )
  );

};
