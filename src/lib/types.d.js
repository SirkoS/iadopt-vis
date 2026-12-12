/**
 * @typedef Layout
 * @property {Array.<Arrow>}  arrows
 * @property {Array.<Box>}    boxes
 */

/**
 * @typedef Text
 *
 * @property {string}         className  CSS classes to be attached
 * @property {string}         [link]     URL to be linked to
 * @property {string}         text       text content
 * @property {number}         x          horizontal center
 * @property {number}         y          vertical center
 */

/**
 * @typedef Box one box to be rendered, representing some component of the Variable
 *
 * @property {string}         className             CSS classes to be attached
 * @property {Concept}        comp                  corresponding component
 * @property {number}         descSeparator         y-coordinate of separator between title and description
 * @property {number}         x                     left coordinate of box
 * @property {number}         y                     upper coordinate of box
 * @property {number}         width                 width of box
 * @property {number}         height                height of box
 * @property {Array.<Text>}   texts                 text elements of the box
 * @property {Record<'x'|'y', number>[]} transform? move the entire element
 */

/**
 * @typedef Arrow one arrow to be rendered
 *
 * @property {boolean}        hideHead        hide arrow head
 * @property {boolean}        rotate          rotate arrow label by 90 degree
 * @property {string}         [text]          label of arrow
 * @property {number}         x               left coordinate of label
 * @property {number}         y               upper coordinate of label
 * @property {string}         type            property this arrow belongs to
 * @property {Array<object>}  path            path description
 * @property {number}         path.x          x-coordinate of a point in the path
 * @property {number}         path.y          y-coordinate of a point in the path
 */
