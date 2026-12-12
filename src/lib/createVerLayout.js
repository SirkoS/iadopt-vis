import Cfg from '../config.js';
import getBox from './createLayout/getBox.js';
import getComponents from './createLayout/getComponents.js';
import getTextDims from './createLayout/getTextDims.js';
import {
  Constraint, Entity, Property, Variable,
} from '../model/models.js';
import './types.d.js';
import { ARROW_LABELS } from './createLayout/common,js';
import getOrderedKeys from './createLayout/getOrderedKeys.js';



/**
 * do the layout for a single Variable
 * @param   {Variable} data     Variable description
 * @param   {string}   order    order of components
 * @returns {Layout}          computed layout
 */
export default function createLayout( data, order = 'pomcs' ) {

  // prep result
  const result = {
    /** @type {Arrow[]} */
    arrows: [],
    /** @type {Box[]} */
    boxes:  []
  };

  /** @type {Box} */
  let box;
  /** @type {Arrow} */
  let arrow;

  // memorize the starting y-coordinate for each box
  let startY            = Cfg.layout.margin;
  let startYConstraint  = Cfg.layout.margin;

  // the Variable itself
  const variableBox = getBox( 'Variable', data, startY );
  result.boxes.push( variableBox );
  startY            += variableBox.height + Cfg.layout.entity.vertMarginTiny;
  startYConstraint  += variableBox.height + Cfg.layout.entity.vertMarginTiny;

  // get main components
  const components = getComponents( data, order );

  // determine width and margins for components
  // no constraints -> full width
  // constraints -> half width
  const hasConstraints = data.getConstraints().length > 0;
  const boxWidth = hasConstraints
    ? (Cfg.layout.width - Cfg.layout.vertical.leftMargin - Cfg.layout.vertical.rightMargin - Cfg.layout.vertical.midMargin) * 0.5
    :  Cfg.layout.width - Cfg.layout.vertical.leftMargin - Cfg.layout.vertical.rightMargin;

  // layout components
  for( const comp of components ) {

    // set width of box
    comp.x = Cfg.layout.vertical.leftMargin;
    comp.width = boxWidth;

    // add the box
    const type = comp instanceof Property
                      ? 'Property'
                      : comp.getRole() == 'StatisticalModifier' ? 'Stat. Mod.'
                        : comp.isSystem() ? 'System' : 'Entity';
    box = getBox( type, comp, startY );
    result.boxes.push( box );

    // add role arrows
    arrow = {
      text: ARROW_LABELS[ comp.getRole() ],
      path: [
        { x: Cfg.layout.margin,             y: box.y + 0.5 * box.height },
        { x: box.x - Cfg.layout.arrowCorr,  y: box.y + 0.5 * box.height },
      ],
      x:    Cfg.layout.margin + 0.5 * (box.x - Cfg.layout.margin - Cfg.layout.arrowCorr),
      y:    box.y + box.height * 0.5,
      dim:  getTextDims( ARROW_LABELS[ comp.getRole() ], null, 'arrow' ),
      type: comp.getRole(),
    };
    result.arrows.push( arrow );

    // add constraints for main component
    startYConstraint = layoutConstraints( variableBox, boxWidth, startYConstraint, comp, result );

    // distance to next box
    startY = Math.max( startY + box.height + Cfg.layout.entity.vertMarginTiny, startYConstraint );

    // add system components, if needed
    if( comp.isSystem() ) {

      // layout system components
      const sysComponents = comp.getComponents();
      const keys = getOrderedKeys( sysComponents );
      for( const key of keys ) {

        for( const sysComp of sysComponents[ key ] ) {

          // main positional layout
          sysComp.x = comp.box.x + Cfg.layout.vertical.leftMarginSys;
          sysComp.width = boxWidth - Cfg.layout.vertical.leftMarginSys;

          // add the box
          box = getBox( 'Entity', sysComp, startY, comp );
          result.boxes.push( box );
          startY += box.height + Cfg.layout.entity.vertMarginTiny;

          // add the corresponding arrow
          const label = key.split( '/' ).pop();
          arrow = {
            text: label,
            path: [
              { x: comp.box.x,                   y: box.y + 0.5 * box.height },
              { x: box.x - Cfg.layout.arrowCorr, y: box.y + 0.5 * box.height },
            ],
            x:    comp.box.x + 0.5 * (box.x - comp.box.x - Cfg.layout.arrowCorr),
            y:    box.y + 0.5 * box.height,
            dim:  getTextDims( label, null, 'arrow' ),
            type: 'system component',
          };
          result.arrows.push( arrow );

          // add constraints for system component
          startYConstraint = layoutConstraints( variableBox, boxWidth, startYConstraint, sysComp, result );
          startY = Math.max( startY, startYConstraint );

        }

      }

      // append to last arrow
      arrow.path.unshift({
        x: comp.box.x,
        y: comp.box.y + comp.box.height,
      });

    }

  }

  // append to last main component arrow
  let lastArrow = result.arrows.findLast( (arr) => ![ 'hasConstraint', 'constrains', 'system component' ].includes( arr.type ) );
  if( lastArrow ) {
    lastArrow.path.unshift({
      x: variableBox.x,
      y: variableBox.y + variableBox.height,
    });
  }

  // add main hasConstraint arrow
  lastArrow = result.arrows.findLast( (arr) => arr.type == 'hasConstraint' );
  if( lastArrow ) {
    lastArrow.path.unshift({
      x: variableBox.x + variableBox.width,
      y: variableBox.y + variableBox.height,
    });
    lastArrow.text = ARROW_LABELS.hasConstraint;
    lastArrow.dim  = getTextDims( ARROW_LABELS.hasConstraint, null, 'arrow' );
    lastArrow.x = lastArrow.path[0].x;
    lastArrow.y = lastArrow.path[0].y + 0.5 * ( lastArrow.path[1].y - lastArrow.path[0].y );
    lastArrow.rotate = true;
  }

  return result;

}




/**
 *
 * @param {Box}                   variableBox
 * @param {number}                boxWidth
 * @param {number}                startYConstraint
 * @param {Entity}                parent
 * @param {Record<string,any[]}   result
 */
function layoutConstraints(variableBox, boxWidth, startYConstraint, parent, result) {


  // collect all constraints locally first
  /** @type {Box[]} */
  const constrBoxes = [];

  // add constraints
  for( const constr of parent.getConstraints() ) {

    // horizontal layout
    constr.x = variableBox.x + variableBox.width - Cfg.layout.vertical.rightMargin - boxWidth;
    constr.width = boxWidth;

    // create
    constrBoxes.push( getBox( 'Constraint', constr, parent.box.y, parent ) );

  }

  // arrange boxes vertically
  if( constrBoxes.length < 1 ) { // no constraint

    return startYConstraint;

  } else if( constrBoxes.length == 1 ) { // one constraint

    // move to center of parent node
    constrBoxes[0].transform = {
      x: 0,
      y: 0.5 * (parent.box.height - constrBoxes[0].height),
    };

  } else { // multiple constraints

    // get overall height required
    const totalHeight = constrBoxes.reduce( (sum, box) => sum + box.height, 0 )
      + (constrBoxes.length - 1) * Cfg.layout.entity.vertMarginTiny;

    // get local start in y-direction
    // 1st try: not lower than parent box and move all others to the top
    // 2nd try: move as much to the top as possible without considering the lower end of the parent box
    let localStartY = parent.box.y + parent.box.height - totalHeight;
    if( localStartY < startYConstraint ) {
      localStartY = startYConstraint;
    }

    // adjust boxes' y-position
    for( const box of constrBoxes ) {
      box.transform = {
        x: 0,
        y: localStartY - box.y,
      };
      localStartY += box.height + Cfg.layout.entity.vertMarginTiny;
    }

  }


  // add all arrows
  let path;
  for( const box of constrBoxes ) {

    // add constrains arrow
    path = [
      { x: box.x,                                                   y: box.y + box.transform.y + 0.5 * box.height },
      { x: box.x - 10,                                              y: box.y + box.transform.y + 0.5 * box.height },
      { x: box.x - 10,                                              y: parent.box.y + 0.5 * parent.box.height },
      { x: parent.box.x + parent.box.width + Cfg.layout.arrowCorr,  y: parent.box.y + 0.5 * parent.box.height },
    ];
    result.arrows.push({
      text: null,
      path: path,
      x:    parent.box.x + parent.box.width + 0.5 * (path[1].x - path[3].x) + Cfg.layout.arrowCorr,
      y:    path[2].y,
      dim:  getTextDims( ARROW_LABELS.constrains, null, 'arrow' ),
      type: 'constrains',
    });

    // add stub for hasConstraint arrow
    result.arrows.push({
      text: null,
      path: [
        { x: variableBox.x + variableBox.width,         y: path[0].y, },
        { x: box.x + box.width + Cfg.layout.arrowCorr,  y: path[0].y, },
      ],
      x:    0,
      y:    0,
      dim:  { width: 0, height: 0 },
      type: 'hasConstraint',
    });

  }

  // add text only to the last arrow
  result.arrows.at( -2 ).text = ARROW_LABELS.constrains;

  // add boxes to global result as well
  result.boxes.push( ... constrBoxes );

  if( constrBoxes.length ) {
    const lastBox = constrBoxes.at( -1 );
    return lastBox.y + lastBox.height + lastBox.transform.y + Cfg.layout.entity.vertMarginTiny;
  } else {
    return startYConstraint;
  }

}
