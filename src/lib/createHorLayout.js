import Cfg from '../config.js';
import calcBoxWidth from './createLayout/equalWidth.js';
import getBox from './createLayout/getBox.js';
import getComponents from './createLayout/getComponents.js';
import getTextDims from './createLayout/getTextDims.js';
import {
  Constraint, Entity, Property, Variable,
} from '../model/models.js';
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
    arrows: [],
    boxes:  []
  };

  let box, arrow;

  // memorize the starting y-coordinate for each box
  let startY = Cfg.layout.margin;

  // the Variable itself
  const variableBox = getBox( 'Variable', data, startY );
  result.boxes.push( variableBox );
  startY += variableBox.height;

  // second row of elements
  startY += Cfg.layout.entity.vertMargin;

  // get elements to show in second row
  const components = getComponents( data, order );

  // calculate widths for each box
  calcBoxWidth( components );

  // entries for all components
  for( const obj of components ) {

    // add the box
    const type = obj instanceof Property
                  ? 'Property'
                  : obj.getRole() == 'StatisticalModifier' ? 'Stat. Mod.'
                    : obj.isSystem() ? 'System' : 'Entity';
    box = getBox( type, obj, startY );
    result.boxes.push( box );

    // add the corresponding arrow
    arrow = {
      text: ARROW_LABELS[ obj.getRole() ],
      path: [
        { x: box.x + 0.5 * box.width, y: variableBox.y + variableBox.height },
        { x: box.x + 0.5 * box.width, y: box.y - 6 },
      ],
      x:    box.x + 0.5 * box.width,
      y:    variableBox.y + variableBox.height + 0.5 * (box.y - variableBox.y - variableBox.height),
      dim:  getTextDims( ARROW_LABELS[ obj.getRole() ] ),
      type: obj.getRole(),
    };
    result.arrows.push( arrow );

    // account for systems
    if( obj.isSystem() ) {

      // create boxes
      const sysComponents = obj.getComponents();
      const keys = getOrderedKeys( sysComponents );
      for( const key of keys ) {

        for( const sysComp of sysComponents[ key ] ) {

          // determine where to start vertically
          const startY = obj.startY
                          ?? obj.box.y + obj.box.height
                             + Cfg.layout.entity.vertMarginMedium;

          // add the box
          box = getBox( 'Entity', sysComp, startY, obj );
          result.boxes.push( box );

          // add the corresponding arrow
          const label = key.split( '/' ).pop();
          arrow = {
            text: label,
            path: [
              { x: box.x + 0.5 * box.width, y: obj.box.y + obj.box.height },
              { x: box.x + 0.5 * box.width, y: box.y - 6 },
            ],
            x:    box.x + 0.5 * box.width,
            y:    obj.box.y + obj.box.height + 0.5 * (box.y - obj.box.y - obj.box.height) - 3,
            dim:  getTextDims( label ),
            type: 'system component',
          };
          result.arrows.push( arrow );
        }

      }
    }

  }

  // add constraints
  for( const obj of components ) {
    layoutConstraints( obj, result );
  }

  // add hasConstraint arrows, if needed
  for( const parent of components ) {

    // skip for entities without constraints
    const constraints = parent.getConstraints();
    if( !constraints.length ) {
      continue;
    }

    // add arrow to first constraint (includes label)
    const x = parent.box.x + parent.box.width + 0.5 * Cfg.layout.entity.horMargin;
    let constraint = constraints[0];
    arrow = {
      text: ARROW_LABELS.hasConstraint,
      path: [
        { x: x, y: variableBox.y + variableBox.height },
        { x: x, y: constraint.box.y + 0.5 * constraint.box.height },
        { x: x - 0.5 * Cfg.layout.entity.horMargin + 6, y: constraint.box.y + 0.5 * constraint.box.height },
      ],
      x:    x,
      y:    variableBox.y + variableBox.height + 0.5 * (parent.box.y - variableBox.y - variableBox.height) + 20,
      dim:  getTextDims( ARROW_LABELS.hasConstraint ),
      type: 'hasConstraint',
      rotate: true,
    };
    result.arrows.push( arrow );

    // arrows for all other constraints
    for( let i=1; i<constraints.length; i++ ) {

      // shortcuts
      const cur  = constraints[ i ],
            prev = constraints[ i - 1 ];

      // add arrow
      arrow = {
        path: [
          { x: x, y: prev.box.y + 0.5 * prev.box.height },
          { x: x, y: cur.box.y  + 0.5 * cur.box.height },
          { x: x - 0.5 * Cfg.layout.entity.horMargin + 6, y: cur.box.y + 0.5 * cur.box.height },
        ],
        x:    x,
        y:    variableBox.y + variableBox.height + 0.5 * (parent.box.y - variableBox.y - variableBox.height) + 20,
        type: 'hasConstraint',
      };
      result.arrows.push( arrow );
    }

  }

  // add hasConstraint arrows for _systems_, if needed
  for( const system of components.filter( (c) => c.isSystem() ) ) {

    // get all constrains
    /** @type {Array.<Constraint>} */
    const constraints = Object.values( system.getComponents() )
      .flatMap( (s) => s )
      .flatMap( (s) => s.getConstraints() );

    // skip for systems without constraints
    if( !constraints.length ) {
      continue;
    }

    // get overall left-most constraint
    const leftConstraint = constraints.reduce( (left, cur) => (left.box.x < cur.box.x ? left : cur), constraints[0] );
    // get overall bottom-most constraint
    // important is the lower end of the box
    const botConstraint = constraints.reduce( (bot, cur) => (bot.box.y + bot.box.height > cur.box.y + cur.box.height ? bot : cur), constraints[0] );

    // add arrow start as a frame (includes label)
    const x = system.box.x + system.box.width + 0.5 * Cfg.layout.entity.horMargin;
    const maxY = botConstraint.box.y + botConstraint.box.height + Cfg.layout.entity.vertMarginTiny;
    const sysHasConstraints = system.getConstraints().length > 0;
    arrow = {
      text: sysHasConstraints ? undefined : ARROW_LABELS.hasConstraint,
      path: [
        {
          x: x,
          y: variableBox.y + variableBox.height,
        }, {
          x: x,
          y: maxY,
        }, {
          x: leftConstraint.box.x + 0.5 * leftConstraint.box.width,
          y: maxY,
        },
      ],
      x:    x,
      y:    variableBox.y + variableBox.height + 0.5 * (system.box.y - variableBox.y - variableBox.height) + 20,
      dim:  getTextDims( ARROW_LABELS.hasConstraint ),
      type: 'hasConstraint',
      rotate: true,
      hideHead: true,
    };
    result.arrows.push( arrow );

    // arrows to the bottom most constraint per system component
    for( const sysComponent of Object.values( system.getComponents() ).flatMap( (c) => c ) ) {

      // get all constraints
      const constraints = sysComponent.getConstraints();

      // skip those without constraints
      if( constraints.length < 1 ){
        continue;
      }

      // get bottom-most constraint
      const botConstraint = constraints.reduce( (bot, cur) => (bot.box.y > cur.box.y ? bot : cur), constraints[0] );

      // add the missing arrow bit
      arrow = {
        path: [
          {
            x: botConstraint.box.x + 0.5 * botConstraint.box.width,
            y: maxY,
          }, {

            x: botConstraint.box.x + 0.5 * botConstraint.box.width,
            y: botConstraint.box.y + botConstraint.box.height + 6,
          },
        ],
        type: 'hasConstraint',
      };
      result.arrows.push( arrow );

    }

  }

  return result;

}



/**
 *
 * @param {Entity}  parent
 * @param {any}     result
 */
function layoutConstraints(parent, result) {

  // shortcut
  const constraints = parent.getConstraints();
  if( !parent.isSystem() && (constraints.length < 1) ) {
    return parent.box.y + parent.box.height;
  }

  // set starting vertical value
  let startY = parent.startY
                  ?? parent.box.y + parent.box.height
                      + Cfg.layout.entity.vertMarginSmall;

  // in case of system, process all components first
  if( parent.isSystem() ) {

    // process components
    const sysComponents = parent.getComponents();
    let newStartY = startY; // startY modified by constraints of components
    for( const key of Object.keys( sysComponents ) ) {
      for( const sysComp of sysComponents[ key ] ) {
        newStartY = Math.max(
          layoutConstraints( sysComp, result ),
          newStartY
        );
      }
    }

    // if any component had constraints, leave some more space
    if( newStartY && (startY != newStartY) ) {
      startY = newStartY += Cfg.layout.entity.vertMarginTiny;
    }

  }

  let first = true; // highlight first constraint in case we have multiple ones
  for( const constraint of constraints ) {

    // copy part of the dimensions from parent box (aka the entity being constrained)
    // TODO layout in case multiple entities are constrained by a single constraint
    constraint.x = parent.box.x;
    constraint.width = parent.box.width;

    // add the box
    const box = getBox( 'Constraint', constraint, startY );
    result.boxes.push( box );

    // add the corresponding arrow
    let arrow;
    if( first ) {

      // full arrow only for the first constraint
      arrow = {
        text: ARROW_LABELS.constrains,
        path: [
          { x: box.x + 0.5 * box.width, y: box.y },
          {
            x: parent.box.x + 0.5 * parent.box.width,
            y: parent.box.y + parent.box.height + 6
          },
        ],
        x:    box.x + 0.5 * box.width,
        y:    parent.box.y + parent.box.height + 0.5 * Cfg.layout.entity.vertMarginSmall + 5,
        dim:  getTextDims( ARROW_LABELS.constrains ),
        type: 'constrains',
      };

      // adjust parent start, if more constraints are coming
      startY = box.y + box.height + Cfg.layout.entity.vertMarginTiny;

      // there can only be one first element
      first = !first;

    } else {

      // later ones get only a path fragment
      arrow = {
        path: [
          { x: box.x + 0.5 * box.width, y: box.y },
          {
            x: parent.box.x + 0.5 * parent.box.width,
            y: startY - Cfg.layout.entity.vertMarginTiny, // account for the distance to next-higher box
          },
        ],
        x:    box.x + 0.5 * box.width,
        y:    parent.box.y + parent.box.height + 0.5 * Cfg.layout.entity.vertMarginSmall + 5,
        type: 'constrains',
        hideHead: true,
      };

    }
    result.arrows.push( arrow );

    // adjust parent start, if more constraints are coming
    startY = box.y + box.height + Cfg.layout.entity.vertMarginTiny;

  }

  return startY;

}


