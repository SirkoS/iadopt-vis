import Cfg from '../../config.js';
import getTextDims from './getTextDims.js';
import splitText from './splitText.js';
import '../types.d.js';

/**
 * gather the full layout-data for a box
 * @param   {string}    type        type of the box
 * @param   {Concept}   data        description
 * @param   {number}    initialY    starting y-coordinate for this level of boxes
 * @param   {Concept}   [parent]    parent; used for SystemComponents
 * @returns {Box}                   layout data
 */
export default function getBox( type, data, initialY, parent ) {

  // center of the box as point of alignment for texts
  // default is based on entire width of visualization
  const boxCenter = (data.x ?? Cfg.layout.margin)
    + 0.5 * (data.width ?? (Cfg.layout.width - 2 * Cfg.layout.margin));

  // width of the box is either given or uses all available space
  const boxWidth = data.width ?? (Cfg.layout.width - 2 * Cfg.layout.margin);

  // prepare description texts
  const lines = [];
  let startY = initialY + 1 * Cfg.layout.entity.header.height;

  // append label as header
  const headerLines = [];
  if( !data.isBlank() || data.getLabel( true ) ) {

    // add title
    headerLines.push(
      ... layoutText({ text: data.getLabel(), startY, boxWidth, boxCenter })
        .map( (line) => ({
          ... line,
          className: 'title',
          link: data.isBlank() || data.getShortIri() ? undefined : data.getIri(),
        }))
    );

    // account for space
    startY = headerLines[ headerLines.length - 1 ].y + Cfg.layout.lineHeight;

  }

  // append separator between header and remaining description
  let descSeparator = startY;
  startY += Cfg.layout.lineHeight;

  // append prefixed IRI, if available
  if( data.getShortIri() ) {
    lines.push({
      x: boxCenter,
      y: startY,
      text:       data.isBlank() ? '' : data.getShortIri(),
      className:  'desc',
      link:       data.getIri(),
    });
    startY += Cfg.layout.lineHeight;
  }

  // append description, if available
  if( data.getComment() ) {
    lines.push( ... layoutText({ text: data.getComment(), startY: startY - Cfg.layout.lineHeight, boxWidth, boxCenter }) );
    startY = lines[ lines.length - 1 ].y + Cfg.layout.lineHeight;
  }

  // if there's no description, remove the space again
  if( lines.length < 1 ) {
    startY -= Cfg.layout.lineHeight;
  }

  // determine additional classnames
  const className = parent
    ? parent.getRole().toLocaleLowerCase()
    : data.getRole().toLocaleLowerCase();

  // base entry for the box
  const box = {
    comp:           data,
    x:              data.x ?? Cfg.layout.margin,
    width:          boxWidth,
    y:              initialY,
    height:         startY - initialY,
    descSeparator:  data.getComment() || data.getShortIri() ? descSeparator : 0,
    className:      `${type.toLowerCase().replace( /[^a-z]*/gi, '' )} ${className}`,
    texts: [
      // box header (type)
      {
        x: boxCenter,
        y: initialY + Cfg.layout.entity.header.height * 0.5,
        text: data.getClassLabel(),
        className: 'type',
      },
      // box header (name of entity)
      ... headerLines,
      // description
      ... lines
    ],
  };

  // attach box to the actual entry
  data.box = box;

  return box;

}



/**
 * @typedef TextLineLayout
 * @property  {number}    x
 * @property  {number}    y
 * @property  {string}    text
 * @property  {string}    className
 */

/**
 * return the proper layout for this text fragment,
 * possibly breaking it into multiple lines
 *
 * @param   {object}  p
 * @param   {string}  p.text
 * @param   {number}  p.startY
 * @param   {number}  p.boxWidth
 * @param   {number}  p.boxCenter
 * @returns {Array<TextLineLayout>}
 */
export function layoutText({ text, startY, boxWidth, boxCenter }) {

  /** @type {Array<TextLineLayout>} */
  const lines = [];

  // split description until it fits the box width
  let commentWidth = getTextDims( text );
  let comment = [ text ];
  let newComment = [];
  const maxWidth = boxWidth - 2 * Cfg.layout.entity.textMargin;
  while( commentWidth.width > maxWidth ) {

    // next split
    newComment = splitText( text, comment.length + 1 );

    // proceed if nothing changed anymore
    if( newComment.length == comment.length ) {
      break;
    }
    comment = newComment;

    // max line length
    commentWidth = comment.reduce( (max, el) => {
      const dims = getTextDims( el );
      return dims.width > max.width ? dims : max;
    }, { width: 0 } );

  }

  // add all lines of the description
  startY += Cfg.layout.lineHeight;
  for( const line of comment ) {
    lines.push({
      x: boxCenter,
      y: startY,
      text:       line,
      className:  'desc',
    });
    startY += Cfg.layout.lineHeight;
  }

  return lines;
}
