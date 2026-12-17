import { A1_COMPLETED_TEACHING_SLIDES } from "./swahiliA1CompletedTeachingSlides.js";
import { SWAHILI_DAY_FIFTEEN_ADMIN_LESSON } from "./swahiliDayFifteenTeachingSlides.js";
import { swahiliB2SlidePacks } from "./swahiliB2GuideSlides.js";
import { SWAHILI_DAY_TWELVE_ADMIN_LESSON, SWAHILI_DAY_THIRTEEN_ADMIN_LESSON } from "./swahiliDayTwelveThirteenTeachingSlides.js";
import { SWAHILI_DAY_ELEVEN_ADMIN_LESSON } from "./swahiliDayElevenTeachingSlides.js";
import { SWAHILI_DAY_ONE_ADMIN_LESSON } from "./swahiliTeachingSlides.js";
import { SWAHILI_DAY_TWO_ADMIN_LESSON } from "./swahiliDayTwoTeachingSlides.js";
import { SWAHILI_DAY_FIVE_ADMIN_LESSON } from "./swahiliDayFiveTeachingSlides.js";
import { SWAHILI_DAY_SIX_ADMIN_LESSON } from "./swahiliDaySixTeachingSlides.js";
import { SWAHILI_DAY_TEN_ADMIN_LESSON } from "./swahiliDayTenTeachingSlides.js";
import { swahiliB1Day26 } from "./swahiliB1Day26.js";
import { swahiliB1Day27 } from "./swahiliB1Day27.js";
import { swahiliB1Day28 } from "./swahiliB1Day28.js";

export const swahiliCourseRoot = "/teaching-slides/course/SWAHILI";
export const swahiliSlidePacks = {
  A1: [
    SWAHILI_DAY_ONE_ADMIN_LESSON,
    SWAHILI_DAY_TWO_ADMIN_LESSON,
    SWAHILI_DAY_FIVE_ADMIN_LESSON,
    SWAHILI_DAY_SIX_ADMIN_LESSON,
    SWAHILI_DAY_TEN_ADMIN_LESSON,
    SWAHILI_DAY_ELEVEN_ADMIN_LESSON,
    SWAHILI_DAY_TWELVE_ADMIN_LESSON,
    SWAHILI_DAY_THIRTEEN_ADMIN_LESSON,
    SWAHILI_DAY_FIFTEEN_ADMIN_LESSON,
    ...A1_COMPLETED_TEACHING_SLIDES,
  ].sort((a,b)=>a.dayNumber-b.dayNumber),
  B1: [swahiliB1Day26, swahiliB1Day27, swahiliB1Day28],
  B2: swahiliB2SlidePacks,
};
