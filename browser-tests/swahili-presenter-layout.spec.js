import { expect, test } from "@playwright/test";

for (const focus of [false, true]) {
  test("long Kiswahili content stays between controls in " + (focus ? "Focus" : "presenter") + " mode", async ({page}, info) => {
    if (info.project.name === "desktop") await page.setViewportSize({width: 1024, height: 600});
    await page.goto("/browser-tests/audit.html");
    await page.evaluate(async (focus) => {
      await import("/src/pages/TeachingSlidesPage.css");
      await import("/src/components/TeachingSlidePresenter.css");
      await import("/src/components/PresenterStudentPicker.css");
      await import("/src/components/PresenterControls.css");
      await import("/src/components/SwahiliTeachingSlides.css");
      const { SWAHILI_DAY_TEN_ADMIN_LESSON } = await import("/src/data/swahiliDayTenTeachingSlides.js");
      const listening = SWAHILI_DAY_TEN_ADMIN_LESSON.stages.find(s => s.id === "listening");
      const reading = SWAHILI_DAY_TEN_ADMIN_LESSON.stages.find(s => s.id === "reading");
      document.body.innerHTML = '<div class="presenter-shell swahili-a2-shell ' + (focus ? 'is-presentation-mode' : '') + '"><main class="presenter-stage swahili-a2-presenter is-presenting is-a2-classroom-style ' + (focus ? 'is-focus-mode' : '') + '">' +
        (focus ? '<div class="swahili-focus-timers"><div class="presenter-focus-stage-timer"><span>Activity timer</span><strong>07:00</strong><div><button>Start</button><button>+30s</button></div></div><div class="presenter-focus-time"><strong>20:00</strong><span>left</span></div></div>' : '<header class="presenter-topbar swahili-a2-presenter__topbar"><button>Class tools</button></header>') +
        '<section class="presenter-student-picker"><div class="presenter-student-toolbar"><button>Pick student</button></div></section>' +
        '<div tabindex="0" class="presenter-content swahili-a2-presenter__content"><h1 id="first">Sikiliza bei na punguzo</h1><details open class="swahili-classroom-check"><summary>Teacher script</summary><p style="white-space:pre-line"></p></details><section class="swahili-classroom-reading"><div class="swahili-classroom-passage"></div></section><section class="swahili-classroom-check"><ol></ol></section><p id="last">Last line of lesson</p></div>' +
        '<nav class="presenter-shared-controls ' + (focus ? 'presenter-focus-dock' : 'presenter-footer') + '"><button>Previous</button><button>Next stage</button></nav>' +
        (focus ? '' : '<footer class="swahili-a2-presenter__foot">Open learner workbook</footer>') + '</main></div>';
      document.querySelector("details p").textContent = listening.notes;
      document.querySelector(".swahili-classroom-passage").textContent = reading.content;
      for (const q of listening.comprehension) { const li=document.createElement("li");li.textContent=q.prompt;document.querySelector(".swahili-classroom-check ol").append(li); }
    }, focus);
    const bounds = await page.evaluate(() => {
      const body=document.querySelector(".swahili-a2-presenter__content"), picker=document.querySelector(".presenter-student-picker"), nav=document.querySelector(".presenter-shared-controls");
      const rect=e=>e.getBoundingClientRect();
      const top=rect(body).top,bottom=rect(body).bottom;
      body.scrollTop=0;
      const firstVisible=rect(document.querySelector("#first")).top>=top-1;
      body.scrollTop=body.scrollHeight;
      const timer = document.querySelector(".swahili-focus-timers");
      return {timerBottom:timer?rect(timer).bottom:0,top,bottom,pickerBottom:rect(picker).bottom,navTop:rect(nav).top,navBottom:rect(nav).bottom,viewport:innerHeight,firstVisible,lastVisible:rect(document.querySelector("#last")).bottom<=bottom+1,scrollable:body.scrollHeight>body.clientHeight,horizontal:body.scrollWidth-body.clientWidth};
    });
    expect(bounds.top).toBeGreaterThanOrEqual(bounds.pickerBottom-1);
    expect(bounds.top).toBeGreaterThanOrEqual(bounds.timerBottom-1);
    expect(bounds.bottom).toBeLessThanOrEqual(bounds.navTop+1);
    expect(bounds.navBottom).toBeLessThanOrEqual(bounds.viewport+1);
    expect(bounds.firstVisible).toBe(true);
    expect(bounds.lastVisible).toBe(true);
    expect(bounds.scrollable).toBe(true);
    expect(bounds.horizontal).toBeLessThanOrEqual(1);
  });
}
