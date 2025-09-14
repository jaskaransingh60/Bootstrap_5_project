const cart = [];
      const cartCountEl = document.querySelector('.cart-count');
      const cartBody = document.getElementById('cartBody');
      const cartBtn = document.getElementById('cartBtn');

      function updateCartUI(){
        cartCountEl.textContent = cart.length;
        if(cart.length === 0){
          cartBody.innerHTML = '<p class="text-muted">Your cart is empty.</p>';
        } else {
          cartBody.innerHTML = '<ul class="list-group mb-3">' + cart.map((p,i)=>
            `<li class="list-group-item d-flex justify-content-between align-items-center bg-dark text-white">
              <div>
                <strong>${p.name}</strong><br><small class="text-muted">₹${p.price}</small>
              </div>
              <div>
                <button class="btn btn-sm btn-outline-danger remove-item" data-i="${i}">Remove</button>
              </div>
            </li>`
          ).join('') + '</ul>' +
          `<div class="d-flex justify-content-between"><strong>Total</strong><strong>₹${cart.reduce((s,a)=>s+a.price,0)}</strong></div>`;
        }
      }

      // ---------- Add to cart + rolling football animation ----------
      function rollFootballToCart(imgSrc, startRect){
        // create ball element
        const ball = document.createElement('img');
        ball.src = imgSrc;
        ball.style.position = 'fixed';
        ball.style.width = '56px';
        ball.style.height = '56px';
        ball.style.borderRadius = '50%';
        ball.style.zIndex = 9999;
        ball.style.left = (startRect.left + startRect.width/2 - 28) + 'px';
        ball.style.top = (startRect.top + startRect.height/2 - 28) + 'px';
        ball.style.pointerEvents = 'none';
        ball.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)';
        document.body.appendChild(ball);

        // target (cart icon)
        const cartRect = cartBtn.getBoundingClientRect();
        const targetX = cartRect.left + cartRect.width/2;
        const targetY = cartRect.top + cartRect.height/2;

        // animate along a curve + rotation (roll)
        gsap.registerPlugin(MotionPathPlugin);
        gsap.to(ball, {
          duration: 1.1,
          ease: "power2.out",
          motionPath: {
            path: [
              {x: 0, y: 0},
              {x: (targetX - (startRect.left + startRect.width/2)) * 0.6, y: -120},
              {x: (targetX - (startRect.left + startRect.width/2)), y: (targetY - (startRect.top + startRect.height/2))}
            ],
            curviness: 1.2
          },
          onUpdate: function() {
            // rotate as it moves to mimic roll
            const progress = this.progress();
            ball.style.transform = 'rotate(' + (progress * 1440) + 'deg)';
          },
          onComplete: function(){
            // pop the cart and remove ball
            gsap.to('.cart-count', {scale:1.3, duration:0.18, yoyo:true, repeat:1, ease:'power1.inOut'});
            ball.remove();
          }
        });
      }

      // wire add-cart buttons
      document.querySelectorAll('.add-cart').forEach(btn=>{
        btn.addEventListener('click', e=>{
          const card = e.target.closest('.product-card');
          const name = card.dataset.name;
          const price = Number(card.dataset.price);
          const img = card.querySelector('.product-img') || card.querySelector('img');
          const imgSrc = img ? img.src : 'https://source.unsplash.com/200x200/?football,ball';

          // push to cart data
          cart.push({name, price});
          updateCartUI();

          // animate ball rolling into cart from product image position
          const rect = img.getBoundingClientRect();
          rollFootballToCart(imgSrc, rect);
        });
      });

      // remove item
      document.addEventListener('click', e=>{
        if(e.target.matches('.remove-item')){
          const i = Number(e.target.dataset.i);
          cart.splice(i,1);
          updateCartUI();
        }
      });

      // ---------- Filters demo ----------
      document.getElementById('filterJersey').addEventListener('click', ()=>{
        document.querySelectorAll('#productGrid .product-card').forEach(card=>{
          const n = card.dataset.name.toLowerCase();
          if(n.includes('jersey')) gsap.to(card.parentElement,{autoAlpha:1,scale:1,duration:0.4});
          else gsap.to(card.parentElement,{autoAlpha:0.08,scale:0.98,duration:0.4});
        });
      });
      document.getElementById('filterAll').addEventListener('click', ()=>{
        document.querySelectorAll('#productGrid .product-card').forEach(card=>{
          gsap.to(card.parentElement,{autoAlpha:1,scale:1,duration:0.4});
        });
      });

      // ---------- GSAP fancy animations ----------
      gsap.registerPlugin(ScrollTrigger);

      // hero text spotlight reveal
      const heroTl = gsap.timeline();
      heroTl.from('.hero h1',{y:30,autoAlpha:0,duration:0.6, ease:'power3.out'})
            .from('.hero p',{y:20,autoAlpha:0,duration:0.5}, '-=0.35')
            .from('.hero .btn',{y:12,autoAlpha:0,duration:0.45,stagger:0.12}, '-=0.35');

      // product cards: fly in from sides with stagger and tilt appearance
      gsap.utils.toArray('#productGrid .col-lg-3').forEach((el, i) => {
        const fromX = (i % 2 === 0) ? -80 : 80;
        gsap.from(el, {
          y: 40, x: fromX, autoAlpha: 0, duration: 0.9, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
          onStart: () => {
            // micro bounce on appearing
            gsap.fromTo(el.querySelector('.product-card'), {scale:0.98}, {scale:1, duration:0.5, ease:'elastic.out(1,0.6)'});
          }
        });
      });

      // product hover tilt
      document.querySelectorAll('.tilt').forEach(card=>{
        card.addEventListener('mousemove', (e)=>{
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;  // 0..1
          const py = (e.clientY - rect.top) / rect.height;  // 0..1
          const rx = (py - 0.5) * 8; // rotateX
          const ry = (px - 0.5) * -12; // rotateY
          gsap.to(card, {duration:0.4, rotationX: rx, rotationY: ry, transformOrigin: "center", ease:'power3.out', boxShadow: '0 20px 40px rgba(0,0,0,0.35)'});
        });
        card.addEventListener('mouseleave', ()=>{
          gsap.to(card, {duration:0.6, rotationX:0, rotationY:0, boxShadow: 'none', ease:'elastic.out(1,0.6)'});
        });
      });

      // small navbar fade on scroll
      gsap.to('nav', {
        backdropFilter: 'blur(6px)', backgroundColor: 'rgba(4,6,12,0.55)', duration: 0.4,
        scrollTrigger: { start: 'top -10', end: 99999, toggleClass: 'scrolled', toggleActions: 'play none none reverse' }
      });

      // contact form micro interaction
      document.getElementById('contactForm').addEventListener('submit', e=>{
        e.preventDefault();
        gsap.to('#contactForm button',{scale:0.96,duration:0.12,yoyo:true,repeat:1});
        alert('Thanks! Well get back to you. (Demo)');
        e.target.reset();
      });

      // init cart UI
      updateCartUI();