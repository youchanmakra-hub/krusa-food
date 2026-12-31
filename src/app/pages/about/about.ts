import { Component } from '@angular/core';
import { STORE_INFO } from '../../data/store.data';

@Component({
  selector: 'app-about',
  standalone: true,
  template: `
    <section class="page-hero-banner txt-center p-lr-15 p-tb-92" style="background-image: url('images/food/hero-pizza.jpg');">
      <h2 class="ltext-105 cl0 txt-center">Our Kitchen</h2>
    </section>

    <section class="bg0 p-t-75 p-b-120">
      <div class="container">
        <div class="row p-b-110">
          <div class="col-md-7 col-lg-8">
            <div class="p-t-7 p-r-85 p-r-15-lg p-r-0-md">
              <h3 class="mtext-111 cl2 p-b-16">Our Story</h3>

              <p class="stext-113 cl6 p-b-26">
                Krusa Food started with a straightforward promise: serve comfort food cooked from scratch and deliver it hot to your door. From crispy smash burgers and 48-hour sourdough pizza to rich tonkotsu ramen and iced ceremonial matcha, every dish is prepped fresh in small batches.
              </p>

              <p class="stext-113 cl6 p-b-26">
                We source local produce, simmer our broths overnight, and bake our desserts daily—never cutting corners on flavor or packaging.
              </p>

              <p class="stext-113 cl6 p-b-26">
                Drop by our kitchen at {{ storeInfo.address }} or call {{ storeInfo.phone }}.
              </p>
            </div>
          </div>

          <div class="col-11 col-md-5 col-lg-4 m-lr-auto">
            <div class="how-bor1">
              <div class="hov-img0">
                <img src="images/food/burger-smash.jpg" alt="Smash Burger" style="border-radius: 8px; aspect-ratio: 4/3; object-fit: cover;" />
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="order-md-2 col-md-7 col-lg-8 p-b-30">
            <div class="p-t-7 p-l-85 p-l-15-lg p-l-0-md">
              <h3 class="mtext-111 cl2 p-b-16">Our Mission</h3>

              <p class="stext-113 cl6 p-b-26">
                Great meals shouldn’t feel complicated. We combine honest ingredients, fast kitchen turnaround, and clear pricing so every lunch break or family dinner feels effortless.
              </p>

              <div class="bor16 p-l-29 p-b-9 m-t-22">
                <p class="stext-114 cl6 p-r-40 p-b-11">
                  Good food is honest, warm, and meant to be shared. Every box leaving our pass should look and taste like it came straight from the counter.
                </p>

                <span class="stext-111 cl8">- {{ storeInfo.credit }}, Founder</span>
              </div>
            </div>
          </div>

          <div class="order-md-1 col-11 col-md-5 col-lg-4 m-lr-auto p-b-30">
            <div class="how-bor2">
              <div class="hov-img0">
                <img src="images/food/hero-noodles.jpg" alt="Hot Noodle Bowls" style="border-radius: 8px; aspect-ratio: 4/3; object-fit: cover;" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AboutComponent {
  readonly storeInfo = STORE_INFO;
}
