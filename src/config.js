export default {

  // layout settings
  layout: {

    // overall dimensions
    width:  850,
    margin:  10,

    // height of a line of text
    lineHeight: 20,

    /** correction value for arrow tips */
    arrowCorr: 6,

    /** margin for cutouts in arrows */
    arrowMargin: 3,

    // settings for a single box
    entity: {

      header: {
        height: 30,
      },

      // additional margin for texts (description / url)
      textMargin: 15,

      // vertical distance between two boxes
      vertMargin: 80,

      // vertical distance between system and its components
      vertMarginMedium: 60,

      // vertical distance between entity and its constraints
      vertMarginSmall: 40,

      // vertical distance between multiple constraints
      vertMarginTiny: 20,

      // horizontal distance between two boxes
      horMargin: 30,

      // minimal distance between text and the borders of the corresponding box
      minPadding: 20,

    },

    /** vertical layout */
    vertical: {

      /** margin on the left hand side */
      leftMargin: 170,

      /** relative margin on the left hand side for system components*/
      leftMarginSys: 125,

      /** margin on the right hand side */
      rightMargin: 30,

      /** horizontal distance with enough space to draw arrows */
      midMargin: 105,

      /** horizontal margin between arrow start/end and text */
      horArrowMargin: 20,

    }

  },

};
