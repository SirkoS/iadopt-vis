/**
 * select the proper render given by mode
 * @param {'hor'|'ver'|null} mode
 */
export async function getRenderer( mode ) {
  switch( mode ) {
    case 'ver':
      return (await import( '../createVerLayout.js' )).default;
    case 'hor':
    default:
      return (await import( '../createHorLayout.js' )).default;
  }
}
