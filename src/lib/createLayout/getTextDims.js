const { helperText, helperCont } = (() => { // helper function if no element is present on the screen

  // short circuit if we have corresponding elements
  let helperText = document.querySelector( '#helper text' );
  let helperCont = document.querySelector( '#helper g:has(text)' );
  if( helperText && helperCont ) {
    return { helperText, helperCont };
  }

  // create wrapping SVG
  const svg = document.createElement( 'svg' );
  svg.style.visibility = 'hidden';
  svg.style.position = 'fixed';
  svg.style.top = '-100';
  svg.style.left = '-100';

  // create container element
  helperCont = document.createElement( 'g' );
  svg.appendChild( helperCont );

  // create text element
  helperText = document.createElement( 'text' );
  helperCont.appendChild( helperText );
  document.body.appendChild( svg );

  return { helperText, helperCont };
})();

const minTextWidth = Math.max(
  getTextDims( 'Property' ).width,
  getTextDims( 'Entity' ).width,
);

/**
 * measure the dimensions of a given text
 * @param     {string}  text        string to be measured
 * @param     {string?} classesText (optional) class of the text element to measure for
 * @param     {string?} classesCont (optional) class of the text element to measure for
 * @returns   {object}              width and height of the rendered text
 */
export default function getTextDims( text, classesText, classesCont ) {

  helperText.classList = classesText ?? '';
  helperText.innerHTML = text;
  helperCont.classList = classesCont ?? '';
  const bbox = helperText.getBoundingClientRect();
  const dims = {
    width:  bbox.width,
    height: bbox.height,
  };
  helperText.innerHTML = '';
  helperText.classList = '';
  return dims;

}

export { minTextWidth, getTextDims };
