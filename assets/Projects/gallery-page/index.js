/**
 * PHOLLERY - 3D Scroll Gallery Interactive Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const body = document.body;
  const cursorDot = document.getElementById('custom-cursor-dot');
  const cursorOutline = document.getElementById('custom-cursor-outline');
  const particleCanvas = document.getElementById('particle-canvas');

  const themeToggleBtn = document.getElementById('btn-theme-toggle');
  const scrollSpacer = document.getElementById('scroll-spacer');
  const galleryScene = document.getElementById('gallery-scene');
  
  // HUD Elements
  const hudProgressBar = document.getElementById('hud-progress-bar');
  const hudActiveTitle = document.getElementById('hud-active-title');
  const hudProgressLabel = document.getElementById('lbl-progress');
  
  // Modal Elements
  const artworkModal = document.getElementById('artwork-modal');
  const artworkModalOverlay = document.getElementById('artwork-modal-overlay');
  const btnModalClose = document.getElementById('btn-modal-close');
  const modal3DCard = document.getElementById('modal-3d-card');
  const modalImgWrapper = document.querySelector('.modal-img-wrapper');
  const modalDisplayImg = document.getElementById('modal-display-img');
  const modalDisplayTag = document.getElementById('modal-display-tag');
  const modalDisplayTitle = document.getElementById('modal-display-title');
  const modalDisplayDesc = document.getElementById('modal-display-desc');
  const modalPaletteContainer = document.getElementById('modal-palette-container');
  let modalTrigger = null;

  // Upload Drawer Elements
  const btnOpenUpload = document.getElementById('btn-open-upload');
  const btnDrawerClose = document.getElementById('btn-drawer-close');
  const uploadDrawer = document.getElementById('upload-drawer');
  const uploadForm = document.getElementById('upload-form');
  const dragDropZone = document.getElementById('drag-drop-zone');
  const inputFile = document.getElementById('input-file');
  const filePreviewContainer = document.getElementById('file-preview-container');
  const filePreviewImg = document.getElementById('file-preview-img');
  const btnRemovePreview = document.getElementById('btn-remove-preview');

  // --- State Variables ---
  let activeLayout = 'helix'; // 'tunnel', 'helix', 'deck'
  let activeTheme = 'noir';   // 'noir', 'alabaster'
  let uploadedImageBase64 = null;
  
  // Scroll Physics (Lerping)
  let scrollY = 0;
  let targetScrollY = 0;
  const scrollLerpSpeed = 0.08;
  
  // Cursor Coordinates
  let mouseX = 0;
  let mouseY = 0;
  let outlineX = 0;
  let outlineY = 0;
  const outlineLerpSpeed = 0.15;
  
  // Gallery Settings & Initial Assets
  const cardData = [
    {
      palette: ['#ff003c', '#0a0a0c', '#20050c', '#5f061e', '#d6002f'],
      artist: 'K. Takahashi',
      medium: 'AI-Enhanced Digital Matte'
    },
    {
      palette: ['#ffffff', '#d6002f', '#111111', '#eaeaea', '#9c001c'],
      artist: 'Elena Rossi',
      medium: 'Minimalist Architecture Render'
    },
    {
      palette: ['#ff003c', '#08080a', '#140c0f', '#8f0a28', '#b3002a'],
      artist: 'Marcus Thorne',
      medium: 'Surrealist Photograph'
    },
    {
      palette: ['#ffffff', '#d6002f', '#151515', '#dadada', '#6c0014'],
      artist: 'Chao-Chih Chen',
      medium: 'Fashion Photography Print'
    },
    {
      palette: ['#ff003c', '#050505', '#1a050d', '#aa082d', '#ffffff'],
      artist: 'Zaria Vance',
      medium: 'Generative 3D Mesh Sculpture'
    },
    {
      palette: ['#ffffff', '#d6002f', '#18181c', '#f5f5f7', '#ff003c'],
      artist: 'Julian Mercer',
      medium: 'Abstract Acrylic on Canvas'
    },
    {
      palette: ['#ff003c', '#080808', '#222222', '#d6002f', '#444444'],
      artist: 'H. Rasmussen',
      medium: 'Automotive Design Render'
    },
    {
      palette: ['#ffffff', '#d6002f', '#1c1819', '#e6e6ea', '#b3002a'],
      artist: 'Silvia Kincaid',
      medium: 'High-Res Macro Photography'
    }
  ];

  // Helper functions for mutable card elements
  let cards = [];
  let numCards = 0;
  
  // Tunnel config
  const tunnelSpacingZ = 1200; // Distance between cards on Z axis
  // Helix config
  const helixRadius = 750;

  // --- Dynamic Card Creation Node helper ---
  function createCardElement(item, index, total) {
    const card = document.createElement('article');
    card.className = 'gallery-card visible';
    card.id = `card-${index}`;
    card.setAttribute('data-index', index);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-controls', 'artwork-modal');
    card.setAttribute('aria-label', `View artwork: ${item.title}`);

    const cardInner = document.createElement('div');
    cardInner.className = 'card-inner';
    const imageContainer = document.createElement('div');
    imageContainer.className = 'card-img-container';
    const image = document.createElement('img');
    image.className = 'card-img';
    image.src = item.imgSrc;
    image.alt = item.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    imageContainer.appendChild(image);

    const cardInfo = document.createElement('div');
    cardInfo.className = 'card-info';
    const cardMeta = document.createElement('div');
    cardMeta.className = 'card-meta';
    const cardTag = document.createElement('span');
    cardTag.className = 'card-tag';
    cardTag.textContent = item.tag;
    const cardIndex = document.createElement('span');
    cardIndex.className = 'card-index';
    cardIndex.textContent = `${String(index).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    cardMeta.append(cardTag, cardIndex);

    const title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = item.title;
    const description = document.createElement('p');
    description.className = 'card-desc';
    description.textContent = item.description;
    const action = document.createElement('div');
    action.className = 'card-action';
    action.append(document.createTextNode('Explore Piece '));
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    action.appendChild(arrow);

    cardInfo.append(cardMeta, title, description, action);
    cardInner.append(imageContainer, cardInfo);
    card.appendChild(cardInner);

    bindCardClick(card);
    return card;
  }

  // Bind click listener for modal view
  function bindCardClick(card) {
    const openModal = () => {
      modalTrigger = card;
      const cardIndex = parseInt(card.getAttribute('data-index')) - 1;
      const cardObj = cardData[cardIndex];
      const imgUrl = card.querySelector('.card-img').getAttribute('src');
      const cardTitle = card.querySelector('.card-title').textContent;
      const cardDesc = card.querySelector('.card-desc').textContent;
      const cardTag = card.querySelector('.card-tag').textContent;

      // Inject details
      modalDisplayImg.setAttribute('src', imgUrl);
      modalDisplayImg.setAttribute('alt', card.querySelector('.card-img').getAttribute('alt'));
      modalDisplayTag.textContent = cardTag;
      modalDisplayTitle.textContent = cardTitle;
      modalDisplayDesc.textContent = cardDesc;
      document.getElementById('modal-display-artist').textContent = cardObj.artist;
      document.getElementById('modal-display-medium').textContent = cardObj.medium;

      // Color Palette Swatches
      modalPaletteContainer.innerHTML = '';
      cardObj.palette.forEach(color => {
        const swatch = document.createElement('div');
        swatch.classList.add('palette-swatch');
        swatch.style.backgroundColor = color;
        swatch.setAttribute('title', color);
        modalPaletteContainer.appendChild(swatch);
      });

      // Update Cursor event listeners for newly rendered swatches
      setTimeout(updateHoverListeners, 100);

      // Open Modal
      artworkModal.classList.add('active');
      artworkModal.setAttribute('aria-hidden', 'false');
      body.style.overflow = 'hidden'; // Lock scrolling
      btnModalClose.focus();
    };

    card.addEventListener('click', openModal);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  }

  // Refresh indexes displays on cards
  function refreshCardIndexes() {
    const allCards = Array.from(document.querySelectorAll('.gallery-card'));
    const total = allCards.length;
    allCards.forEach((c, idx) => {
      c.setAttribute('data-index', idx + 1);
      c.id = `card-${idx + 1}`;
      const indexSpan = c.querySelector('.card-index');
      if (indexSpan) {
        indexSpan.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
    });
  }

  // --- Initialize Dynamic Gallery on Page Load ---
  function initGallery() {
    // 1. Fetch custom curated cards from storage
    let customArtworks = [];
    try {
      const stored = localStorage.getItem('phollery_custom_cards');
      if (stored) {
        customArtworks = JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to parse custom artworks from local storage", e);
    }

    // 2. Count existing HTML hardcoded cards
    const initialDOMCards = Array.from(document.querySelectorAll('.gallery-card'));
    const initialCount = initialDOMCards.length;
    const totalCount = initialCount + customArtworks.length;

    // Update indexes of hardcoded ones first
    initialDOMCards.forEach((card, idx) => {
      bindCardClick(card);
      const indexSpan = card.querySelector('.card-index');
      if (indexSpan) {
        indexSpan.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
      }
    });

    // 3. Append stored custom ones dynamically
    customArtworks.forEach((art, idx) => {
      const newIndex = initialCount + idx + 1;
      const cardNode = createCardElement(art, newIndex, totalCount);
      galleryScene.appendChild(cardNode);
      cardData.push({
        palette: art.palette,
        artist: art.artist,
        medium: art.medium
      });
    });

    // 4. Update mutable references
    cards = Array.from(document.querySelectorAll('.gallery-card'));
    numCards = cards.length;
    updateScrollSpacerHeight();
  }

  // --- Custom Cursor Logic ---
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Position dot immediately
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  // Track hoverable elements to resize outline
  function updateHoverListeners() {
    const hoverables = document.querySelectorAll('button, a, .gallery-card, .modal-close-btn, .palette-swatch, .drag-drop-zone');
    hoverables.forEach(el => {
      el.removeEventListener('mouseenter', addCursorHover);
      el.removeEventListener('mouseleave', removeCursorHover);
      
      el.addEventListener('mouseenter', addCursorHover);
      el.addEventListener('mouseleave', removeCursorHover);
    });
  }

  function addCursorHover() {
    body.classList.add('cursor-hover');
  }

  function removeCursorHover() {
    body.classList.remove('cursor-hover');
  }

  // --- Particle Canvas Engine ---
  let particles = [];
  const ctx = particleCanvas.getContext('2d');

  function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      this.x = Math.random() * particleCanvas.width;
      this.y = particleCanvas.height + Math.random() * 50;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedY = Math.random() * 0.8 + 0.2;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.hue = 345; // Red hue
      this.saturation = 100;
      this.lightness = activeTheme === 'noir' ? 50 : 45;
    }
    
    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      
      this.speedX += (Math.random() - 0.5) * 0.05;
      this.speedX = Math.max(-0.4, Math.min(0.4, this.speedX));
      
      if (this.y < -10 || this.x < -10 || this.x > particleCanvas.width + 10) {
        this.reset();
      }
    }
    
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.shadowBlur = activeTheme === 'noir' ? 6 : 0;
      ctx.shadowColor = `hsl(${this.hue}, ${this.saturation}%, 50%)`;
      ctx.fillStyle = `hsl(${this.hue}, ${this.saturation}%, ${this.lightness}%)`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Populate particles
  const particleCount = 60;
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // --- Scroll Handler ---
  window.addEventListener('scroll', () => {
    targetScrollY = window.pageYOffset;
  });

  // Dynamic Scroll Height Adjuster
  function updateScrollSpacerHeight() {
    scrollSpacer.style.height = `${numCards * 80 + 100}vh`;
    hudProgressLabel.textContent = 'Rotation';
  }

  // --- 3D Projection & Scroll Interpolation Animation Loop ---
  function updateGallery() {
    // 1. Interpolate Scroll (Lerping)
    scrollY += (targetScrollY - scrollY) * scrollLerpSpeed;
    if (Math.abs(targetScrollY - scrollY) < 0.05) scrollY = targetScrollY;

    // Calculate Scroll Progress (0 to 1)
    const maxScroll = scrollSpacer.offsetHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    
    // Update Progress Bar
    hudProgressBar.style.width = `${progress * 100}%`;

    // 2. Compute Active Card for HUD
    let activeIndex = 0;

    // Helix math: scroll rotates the scene cylinder around the vertical Y-axis
    const sceneRotY = progress * 360;
    galleryScene.style.transform = `translateZ(-900px) rotateY(${-sceneRotY}deg)`;

    const angleStep = 360 / numCards;
    activeIndex = Math.round(sceneRotY / angleStep) % numCards;
    if (activeIndex < 0) activeIndex += numCards;

    cards.forEach((card, idx) => {
      card.classList.add('visible');
      card.style.pointerEvents = 'auto';
      card.style.opacity = 1;
      
      const theta = idx * angleStep;
      card.style.transform = `rotateY(${theta}deg) translateZ(${helixRadius}px)`;
    });

    // Update Floating HUD Title
    if (cards[activeIndex]) {
      const activeTitle = cards[activeIndex].querySelector('.card-title').textContent;
      if (hudActiveTitle.textContent !== activeTitle) {
        hudActiveTitle.style.opacity = 0;
        setTimeout(() => {
          hudActiveTitle.textContent = activeTitle;
          hudActiveTitle.style.opacity = 1;
        }, 150);
      }
    }

    // Smooth Cursor outline interpolation
    outlineX += (mouseX - outlineX) * outlineLerpSpeed;
    outlineY += (mouseY - outlineY) * outlineLerpSpeed;
    cursorOutline.style.left = `${outlineX}px`;
    cursorOutline.style.top = `${outlineY}px`;

    // Loop
    requestAnimationFrame(updateGallery);
  }

  // Run initialization code first
  initGallery();
  
  // Kickstart animation loop
  requestAnimationFrame(updateGallery);



  // --- Theme Toggle Handler ---
  themeToggleBtn.addEventListener('click', () => {
    if (activeTheme === 'noir') {
      body.classList.remove('theme-noir');
      body.classList.add('theme-alabaster');
      activeTheme = 'alabaster';
      themeToggleBtn.innerHTML = '☾';
    } else {
      body.classList.remove('theme-alabaster');
      body.classList.add('theme-noir');
      activeTheme = 'noir';
      themeToggleBtn.innerHTML = '✦';
    }
    
    particles.forEach(p => {
      p.lightness = activeTheme === 'noir' ? 50 : 45;
    });
  });

  // --- Add Artwork Drawer Event Bindings ---
  btnOpenUpload.addEventListener('click', () => {
    uploadDrawer.classList.add('active');
    uploadDrawer.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden'; // Lock layout scrolls
  });

  function closeDrawer() {
    uploadDrawer.classList.remove('active');
    uploadDrawer.setAttribute('aria-hidden', 'true');
    body.style.overflow = ''; // Release scroll lock
    resetUploadForm();
  }

  btnDrawerClose.addEventListener('click', closeDrawer);

  // Drag & drop selection trigger
  dragDropZone.addEventListener('click', (e) => {
    if (e.target !== btnRemovePreview) {
      inputFile.click();
    }
  });

  inputFile.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  });

  dragDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dragDropZone.classList.add('dragover');
  });

  dragDropZone.addEventListener('dragleave', () => {
    dragDropZone.classList.remove('dragover');
  });

  dragDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    
    // File Reader to convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImageBase64 = e.target.result;
      filePreviewImg.src = uploadedImageBase64;
      filePreviewContainer.style.display = 'flex';
    };
    reader.readAsDataURL(file);
  }

  btnRemovePreview.addEventListener('click', (e) => {
    e.stopPropagation();
    resetUploadPreview();
  });

  function resetUploadPreview() {
    uploadedImageBase64 = null;
    inputFile.value = '';
    filePreviewImg.src = '';
    filePreviewContainer.style.display = 'none';
  }

  function resetUploadForm() {
    uploadForm.reset();
    resetUploadPreview();
  }

  // Handle curate form submit
  uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!uploadedImageBase64) {
      alert('Please upload an artwork image first.');
      return;
    }

    const title = document.getElementById('input-title').value.trim();
    const tag = document.getElementById('input-tag').value.trim();
    const artist = document.getElementById('input-artist').value.trim();
    const medium = document.getElementById('input-medium').value.trim();
    const description = document.getElementById('input-desc').value.trim();

    // Aesthetic color analysis palette helper
    const palette = [
      '#ff003c',
      activeTheme === 'noir' ? '#09090b' : '#ffffff',
      '#d6002f',
      activeTheme === 'noir' ? '#18181c' : '#f4f4f7',
      '#990022'
    ];

    const newArtwork = {
      imgSrc: uploadedImageBase64,
      title,
      tag,
      artist,
      medium,
      description,
      palette
    };

    // 1. Curate card element and push metadata
    cardData.push({
      palette: newArtwork.palette,
      artist: newArtwork.artist,
      medium: newArtwork.medium
    });

    const nextIndex = cards.length + 1;
    const cardNode = createCardElement(newArtwork, nextIndex, nextIndex);
    galleryScene.appendChild(cardNode);

    // 2. Rebuild arrays
    cards = Array.from(document.querySelectorAll('.gallery-card'));
    numCards = cards.length;
    refreshCardIndexes();

    // 3. Persist to LocalStorage
    try {
      const stored = localStorage.getItem('phollery_custom_cards');
      const customList = stored ? JSON.parse(stored) : [];
      customList.push(newArtwork);
      localStorage.setItem('phollery_custom_cards', JSON.stringify(customList));
    } catch (quotaError) {
      console.warn("Storage quota limit exceeded. Saving curated item in active memory only.", quotaError);
      alert("Artwork curated! Notice: Due to storage size constraints, this custom piece will only persist during your active browser session.");
    }

    // 4. Update coordinates and clean UI
    updateScrollSpacerHeight();
    updateHoverListeners();
    closeDrawer();

    // 5. Scroll smoothly to spotlight the new curated artwork
    setTimeout(() => {
      const maxScroll = scrollSpacer.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: maxScroll,
        behavior: 'smooth'
      });
    }, 650);
  });

  // --- Modal Close triggers ---
  function closeModal() {
    if (!artworkModal.classList.contains('active')) {
      return;
    }
    artworkModal.classList.remove('active');
    artworkModal.setAttribute('aria-hidden', 'true');
    body.style.overflow = ''; // Unlock scrolling
    modal3DCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    if (modalTrigger) {
      modalTrigger.focus();
    }
  }

  btnModalClose.addEventListener('click', closeModal);
  artworkModalOverlay.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // 3D Card mouse tilt physics inside Modal
  modalImgWrapper.addEventListener('mousemove', (e) => {
    const rect = modalImgWrapper.getBoundingClientRect();
    
    // Mouse coords relative to modal container center (normalized from -1 to 1)
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const normX = (e.clientX - centerX) / (rect.width / 2);
    const normY = (e.clientY - centerY) / (rect.height / 2);
    
    const maxTiltAngle = 12; // Degrees
    const rotY = normX * maxTiltAngle;
    const rotX = -normY * maxTiltAngle; // Invert Y axis

    modal3DCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  modalImgWrapper.addEventListener('mouseleave', () => {
    modal3DCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  // Bootstrap cursor listeners
  updateHoverListeners();
});
