export const BRAND = {
  name: 'the family documentary project',
  tagline: 'An ode to family',
  description: 'Keeping your family stories alive through documentary-style filmmaking.',
  mission: 'COMMITTED TO THE PRESERVATION OF MEMORIES.',
  email: 'info@familydocumentaryproject.com',
  phone: '804-432-4773',
  phoneHref: 'tel:+18044324773',
  contactPerson: 'Victoria',
  instagram: 'https://instagram.com/familydocumentaryproject',
  facebook: 'https://www.facebook.com/profile.php?id=61556057250683',
  tiktok: 'https://www.tiktok.com/@familydocumentaryproject',
  // Teaser page for the app, hosted separately from this site.
  appUrl: 'https://family-documentary.lovable.app/get',
}

export const CLOSING_CTA = `Please don't hesitate to reach out with any questions regarding our process.`

export const HOME_INTRO = `Generational storytelling is the closest thing we have to immortality. Being surrounded by family gives us the strength to move across the timeline of life with confidence. As the conduit for this practice, we are committed to creating an experience that honors your story and reminds us all of just how powerful the gathering of family can be.`

export const WHAT_WE_OFFER = `We come to you, sit down and go through your old photos and old media, then interview you as you take us through the vaults of your memory to piece together a documentary that tells the story of your life's adventures. For over a decade we've dug up thousands of memories, creating a visual archive to be enjoyed and preserved for generations to come. The experience we facilitate will leave you not only with a tangible product, but more memories of togetherness to hold onto.`

// Four varieties of the same core offering — a filmed or recorded interview,
// digitized media, or both, delivered as a documentary. videoKey points at a
// short looping example clip in MEDIA; leave that entry blank until a real
// clip is ready and the card will show a placeholder instead.
export const DOCUMENTARY_STYLES = [
  {
    id: 'subject_centered',
    label: 'Interview',
    name: 'Subject-Centered Interview',
    copy: "A filmed and edited, in-depth interview with your subject. No additional media, just their story in their own words. Expect a two-camera set up for one subject, and a three-camera set up for two subjects.",
    image: '/images/tfdp-website-image-02.jpg',
    videoKey: 'styleSubjectCentered',
    focus: '28% 40%',
    // Ola's film: a filmed interview with no archive cut into it.
    exampleYouTube: 'O7-raGu7hvw',
  },
  {
    id: 'subject_with_media',
    label: 'Interview + archive',
    name: 'Subject Centered Interview with B-roll',
    copy: 'A filmed interview enhanced with activities captured and old photos and videos digitized and woven throughout. Expect a two-camera set up for one subject, and a three-camera set up for two subjects.',
    image: '/images/tfdp-website-image-11.jpg',
    videoKey: 'styleWithDigitizedMedia',
    focus: '70% 40%',
    // Rembert's film, which is the one with the archive woven through it.
    exampleYouTube: 'iFzWdwkM3fc',
  },
  {
    id: 'audio_ken_burns',
    label: 'Voice over media',
    name: 'Audio Interview with Ken Burns-Style Media Overlay',
    copy: 'An audio-only interview paired with panning, animated photos and video clips for a documentary look.',
    image: '/images/tfdp-website-image-10.jpg',
    videoKey: 'styleAudioKenBurns',
    focus: '66% 45%',
    // Julee's childhood film, which is this style done properly: her voice
    // over the photographs. Unlisted on YouTube, like the others, because at
    // 417MB it is four times GitHub's file limit.
    exampleYouTube: 'nmqFw7Fvn-E',
  },
] as const

export const DOCUMENTARY_PROCESS = [
  {
    step: 'Preliminary Interview',
    copy: 'We sit down together, on camera. This one is mostly for our own reference, so we can work out which stories have photographs, film or objects behind them. We will go through them with you together or leave you with a list of what to look for. Some of the rawest moments in the finished film come from this.',
  },
  {
    step: 'Research',
    copy: 'Then we go and learn about them. We talk to the people around them, and we look at the photographs before we ever ask about them. If they served, we find out where and with whom. A general question gets a general answer. Asking about a particular winter, in the place they actually were, gets you the thing they have not said out loud in years.',
  },
  {
    step: 'Digitization',
    copy: 'We come and collect your media, anything from 8mm reels to loose slides, and digitize them. Once it is organized in order, it always raises more questions, and those go into the interview too.',
  },
  {
    step: 'Set Design',
    copy: 'Once we know where the interview will happen, we arrive early and rearrange furniture and objects if the subject wants to be stationary, into a comfortable setting with proper light.',
  },
  {
    step: 'Production',
    copy: 'The crew arrives an hour ahead to set cameras, lights and audio gear. The interview itself can run for hours or days, it is all relative to client requests. Some people want to sit and talk. Some need to be moving, walking the house, holding things. We follow their lead.',
  },
  {
    step: 'We Follow You',
    copy: 'Over the following days we come back. First for the photographs that surfaced, and then for everything the sitting-down part cannot show: the car in the garage, the kitchen, the writing desk, the trail they have walked for thirty years. A person is not only what they say about themselves, and we would rather film the whole of someone than just interview them.',
  },
  {
    step: 'Editing',
    copy: 'The editing time is dependent on how long we follow a subject. You will see the cut before it is final. Expect weekly updates from the editing team.',
  },
  {
    step: 'Delivery',
    copy: 'We deliver by hand, on a hard drive, and show the family how to access, share and watch it. A private Google Drive folder is also created and the final production is hosted on a private YouTube link.',
  },
]

export const AUDIO_INTRO = `We all know what it is like to wish we could hear their voice one last time, wishing they could tell us their stories again and again. This service makes that a reality. We bring preservation to more families, without the full production of a documentary, so you don't have to wish you'd saved those voicemails.`

export const AUDIO_PROCESS = [
  {
    step: 'Book a Consult',
    copy: "Schedule a phone or video consult. We'll talk through your family's story and figure out if it's a good fit.",
  },
  {
    step: 'We Sit Down Together',
    copy: "We visit in person and mic everyone up, then sit with your family as you share stories and pass around photos and videos together.",
  },
  {
    step: 'We Digitize & Edit',
    copy: "Back in the studio, we digitize your media and craft a Ken Burns-style film, with your photos and videos layered over the recording of your loved one telling their story.",
  },
  {
    step: 'Delivery',
    copy: "Your finished keepsake film is delivered to you, ready to share and pass down for generations.",
  },
]

export const DIGITIZING_INTRO = `We help families bring together the cherished pieces that tell the story of their loved ones' lives. Preserving memories is our greatest passion, and one of the ways we do this is by digitizing photos and videos, to create a digital archive of your cherished memories.`

export const DIGITIZING_DIFFERENTIATOR = `We want to make sure your media is treated with the utmost care and respect, so we come directly to you rather than asking you to ship your materials to us.`

export const DIGITIZING_SERVICES = [
  {
    name: 'Organization',
    copy: "We assist you in gathering and organizing both physical and digital photos and videos, ensuring they're securely stored and preserved for a lifetime.",
  },
  {
    name: 'Digitization',
    copy: "Once all your photos, slides, film and home videos are collected, we'll digitize them into high-quality digital files and deliver them in neatly organized folders on a flash drive.",
  },
  {
    name: 'Output',
    copy: "We carefully select your favorite pieces of media and craft them into a meaningful video for you to share with your loved ones. We place the appropriate media overtop of your loved one's audio or video interview to paint the picture of their life.",
  },
]

export const OUR_WHY_TITLE = `Surrounded by storytellers.`

// First person throughout, on purpose. The rest of the site is "we"; this
// page is Victoria's own story and reads false in the plural.
export const OUR_WHY_BEFORE = [
  `My father had eleven aunts and uncles, so I grew up with eleven great aunts and uncles of my own, more grandparents than I could keep straight, and great grandparents who were still with us well into my early adulthood. None of it seemed remarkable to me until I noticed how rare it was among my peers.`,
  `In college, I made my senior thesis about the veterans of the Second World War and called it A Fading Fraternity. My grandfather, who served with the 517th in the 82nd Airborne, was the reason. I drove the length of Virginia to find men like him and asked them about their whole lives, not only the war: who they were before it, what they carried through it, and who they became when they came home.`,
]

export const OUR_WHY_AFTER = [
  `Then, one by one, those men began to leave us.`,
  `Each family already had the finished film, so what they asked for next surprised me. Did I still have the raw interview, all of it? They didn't want the edit. They wanted the hours of him simply talking, his voice uncut, to keep.`,
  `That was when I understood that if those families needed this, so did mine. I turned the camera toward my own grandparents and great aunts and uncles, the people I had grown up beside and somehow never thought to ask. Soon, other families began asking me to do the same for them.`,
  `So much of a generation leaves quietly. I have watched it go, and I have also seen what it means to a family to have kept it in time. A story doesn't need to be grand to be worth keeping. It only needs to be kept well, and I would be honored to keep yours.`,
]

export const GIVING_BACK_COPY = `Every month we host a free pop-up at a partnering community. Bring three to six photographs and we digitize them on the spot, then sit down and record you telling us the stories behind them. You keep the scans. Your family keeps the recording. There is no cost and nothing to sign up for on the day.`

export const GIVING_BACK_CTA = `If you help run a community that would benefit from this, please reach out and we will bring a pop-up to you.`

export const OUR_PROCESS_INTRO = [
  `We make one thing: documentaries for families. Everything else we do serves that. We do our research before we film. We come with the questions families often don't think to ask. We capture the subject in their element. We scan the old slides, 8mm reels, and photographs, because a story feels truer when you can see the faces in it. None of that is extra. It's just what it takes to tell someone's story right.`,
  `What changes from family to family is how the story comes out. Some people want to sit down across from you and talk. Others need to keep moving: walking you through town or through the house, picking things up, pointing at pictures on the wall. Neither way is better. People tell their stories in their own way, and our job is to be ready when they do.`,
]

export const WHAT_TO_EXPECT = [
  {
    q: 'How long does the filming take?',
    a: 'The main interview can run up to four hours, with breaks whenever they want one. We never push someone past the point where they are enjoying it. If they are tired at ninety minutes, we stop at ninety minutes and come back.',
  },
  {
    q: 'How many visits is it?',
    a: 'We like to work with two to five sessions, a few days for the interview questions, a session to go through the media, and however many days it takes to film them doing the things they enjoy.',
  },
  {
    q: 'What do I need to do to get ready?',
    a: 'Nothing, and please do not sort the photographs first. Half of what we find comes out of the boxes nobody organized. Leave them as they are and we will go through them together.',
  },
  {
    q: 'Does the house need to be tidy?',
    a: 'No. We pick the spot and light around whatever is there. A room that looks lived in is usually better than a room that looks staged.',
  },
  {
    q: 'What if they do not want to be on camera?',
    a: 'Then we do not use one. Plenty of people will talk freely into a microphone who freeze in front of a lens.',
  },
  {
    q: 'What if they get tired, or it is an emotional day?',
    a: 'No problem at all. We stop, we wait, or we come back.',
  },
  {
    q: 'How long until we see it?',
    a: 'Two to three months from the last visit, with weekly updates along the way. You see a cut before it is finished so you can tell us if you would like anything changed.',
  },
  {
    q: 'What do we get at the end?',
    a: 'The finished film delivered by hand on a hard drive, and your digitized media, organized, yours to keep. We also create a family Google Drive account to store your media, and upload your final documentary under a private YouTube link within the same family account.',
  },
]

export const BOOKING_STATUSES = [
  'consult_scheduled',
  'payment_requested',
  'booked',
  'interview_completed',
  'media_received',
  'in_editing',
  'ready_for_review',
  'delivered',
] as const

export const BOOKING_STATUS_LABELS: Record<(typeof BOOKING_STATUSES)[number], string> = {
  consult_scheduled: 'Consult Scheduled',
  payment_requested: 'Payment Requested',
  booked: 'Booked',
  interview_completed: 'Interview Completed',
  media_received: 'Media Received',
  in_editing: 'In Editing',
  ready_for_review: 'Ready for Review',
  delivered: 'Delivered',
}

export const SERVICE_TYPE_LABELS: Record<'documentary' | 'guided_session' | 'audio', string> = {
  documentary: 'The Documentary (In-Person)',
  guided_session: 'Guided Session (Virtual, retired)',
  audio: 'Audio (In-Person)',
}

// YouTube video ids, not full URLs. Empty means "not supplied yet": every
// player falls back to a labelled placeholder, so the site builds and ships
// without them. Paste the id from a watch URL, the part after v=.
//
// These must be UNLISTED on YouTube, not Private. A private video cannot be
// embedded and shows "Video unavailable" to every visitor. Unlisted is
// viewable by anyone with the link, embeddable, and kept out of search and
// off the channel page.
export const YOUTUBE = {
  // Unlisted YouTube ids, not full URLs: the part after v= in a watch link.
  // A PRIVATE video cannot be embedded and shows "Video unavailable" to every
  // visitor. Unlisted is viewable by anyone with the link, embeddable, and
  // kept out of search and off the channel page.
  //
  // Empty renders a labelled placeholder, so the site ships without them.
  splashTeaser: 'iFzWdwkM3fc',      // Rembert, on the splash at /
  homeHero: 'iFzWdwkM3fc',          // Rembert again, top of the home page
  homeFeature: 'qogtFPn1XJo',       // Edward, further down the home page
  ourWhyFeature: 'Cm_YIx2KyQ0',     // Clara, on Purpose
  ourProcessFeature: 'O7-raGu7hvw', // Ola, on Our Process
  fadingFraternity: 'DyNgqHNuwgg',  // The senior thesis, on Purpose
}

/**
 * Where each film's window sits on a phone, 0 to 100.
 *
 * A 16:9 film filled to a tall screen has to be about three and a half times
 * the width of the phone for its height to reach, so three quarters of the
 * picture is off screen. Filling it is what keeps YouTube's title and its
 * "Watch on YouTube" button off the screen too, and neither can be turned
 * off on a live player, so the crop is the price of a clean frame.
 *
 * This decides which quarter stays: 0 holds the left edge of the picture,
 * 50 the middle, 100 the right. Lower the number to see more of the left of
 * the picture, raise it to see more of the right. Nothing above 640px wide
 * is affected — there the frame does not overflow, so there is nothing to
 * aim.
 *
 * A film cuts between shots and its subject moves, so one number cannot
 * follow them; it picks the side the film mostly lives on.
 */
export const PHONE_FILM_FOCUS = {
  // She sits about a quarter of the way across the picture: centred, the
  // window began to the right of her and cut her off at the screen's edge.
  homeHero: 25, // Rembert, the home page hero
  homeFeature: 50, // Edward, further down the home page
  // The film cuts between set-ups and she does not sit in the same part of
  // every one, so this is a compromise across them rather than a frame.
  // An inch on a phone is about a third of its width, and the screen holds
  // a third of the picture, so an inch on screen is twelve points of
  // picture: eighteen on this scale.
  ourProcessFeature: 18, // Ola, on Our Process
}

export const MEDIA = {
  // Baba's teaser, shown on the splash. Drop the files in as
  // public/media/splash.mp4 and public/media/splash-poster.jpg.
  splashVideo: '',
  splashPoster: '/media/splash-poster.jpg',
  homeHeroVideo: '/videos/home-hero.mp4',
  generationalClip: '/videos/grandmama.mp4',
  // Only the Audio page reads this. The clip that used to sit here
  // (Corporal Jimmy Royer) lived on the old WordPress site and wasn't
  // among the recovered files, so it borrows the documentary hero for now.
  audioVideo: '/videos/documentary-hero.mp4',
  // Served from public/videos/ (local files, not hotlinked) — the page hides
  // each video section entirely if its file isn't present.
  documentariesNewHeroVideo: '/videos/documentary-hero.mp4',
  documentariesProcessVideo: '/videos/our-process.mp4',
  digitizingHeroVideo: '/videos/dancing-lessons.mp4',
  memorialVideoExample: '/videos/memorial-teaser.mp4',
  // NOTE: this file is 640x360 with no audio track at all. It was cut down
  // when it served as a muted page background. Replace with a proper export.
  fadingFraternity: '/videos/fading-fraternity.mp4',
  // Short looping example clips for the four "What We Offer" style cards.
  // Dropped into public/videos/ by hand — until a file exists at one of these
  // paths, Home falls back to a placeholder box for that card.
  styleSubjectCentered: '/videos/style-subject-centered.mp4',
  styleWithDigitizedMedia: '/videos/style-digitized-media.mp4',
  styleAudioKenBurns: '/videos/style-ken-burns.mp4',
  styleAudioTranscript: '/videos/style-transcript.mp4',
  // Still photograph, supplied by hand. Empty renders a placeholder.
  processSetupImage: '/images/process-setup.svg',
  // Behind the process steps: a scanned album, so the page about digitizing
  // someone's archive is sitting on one.
  processBackdrop: '/images/tfdp-website-image-34.jpg',
  // Beside What to Expect: a scanned class photograph, dated on the board in
  // the frame, so the column shows what comes out of a family's boxes.
  expectImage: '/images/tfdp-website-image-25.jpg',
  // Six, six and five across the three pages. Dealt rather than sliced, so
  // each band holds a mix of scanned prints and photographs we took instead
  // of a run of one kind.
  homeGallery: [
    '/images/fam-memories-brochure-3.jpg',
    '/images/tfdp-website-image-01.jpg',
    '/images/tfdp-pop-1.jpg',
    '/images/tfdp-website-image-04.jpg',
    '/images/tfdp-website-image-07.jpg',
    '/images/tfdp-website-image-11.jpg',
  ],
  documentariesGallery: [
    '/images/fam-memories-brochure-4.jpg',
    '/images/tfdp-website-image-02.jpg',
    '/images/tfdp-pop.jpg',
    '/images/tfdp-website-image-05.jpg',
    '/images/tfdp-website-image-08.jpg',
    '/images/tfdp-website-image-12.jpg',
  ],
  processGallery: [
    '/images/fam-memories-brochure-6.jpg',
    '/images/tfdp-website-image-03.jpg',
    '/images/tfdp-louise.jpg',
    '/images/tfdp-website-image-06.jpg',
    '/images/tfdp-website-image-10.jpg',
  ],
  digitizingGallery: [
    '/images/tfdp-website-image-13.jpg',
    '/images/tfdp-website-image-14.jpg',
    '/images/tfdp-website-image-15.jpg',
    '/images/tfdp-website-image-16.jpg',
    '/images/tfdp-website-image-17.jpg',
    '/images/tfdp-website-image-18.jpg',
    '/images/tfdp-website-image-19.jpg',
    '/images/tfdp-website-image-20.jpg',
    '/images/tfdp-website-image-21.jpg',
    '/images/tfdp-website-image-22.jpg',
    '/images/tfdp-website-image-23.jpg',
    '/images/tfdp-website-image-24.jpg',
    '/images/tfdp-website-image-25.jpg',
    '/images/tfdp-website-image-26.jpg',
  ],
  // Digitized archive pieces, cross-dissolving behind the Giving Back
  // sign-up: veterans, family portraits and documents, all visibly scanned.
  givingBackSlideshow: [
    '/images/tfdp-website-image-25.jpg',
    '/images/tfdp-website-image-21.jpg',
    '/images/tfdp-website-image-22.jpg',
    '/images/tfdp-website-image-20.jpg',
    '/images/tfdp-website-image-18.jpg',
    '/images/tfdp-pop-1.jpg',
    '/images/fam-memories-brochure-6.jpg',
    '/images/tfdp-website-image-04.jpg',
    '/images/tfdp-website-image-03.jpg',
    '/images/tfdp-website-image-11.jpg',
  ],
  givingBackGallery: [
    '/images/tfdp-website-image-27.jpg',
    '/images/tfdp-website-image-28.jpg',
    '/images/tfdp-website-image-29.jpg',
    '/images/tfdp-website-image-30.jpg',
    '/images/tfdp-website-image-31.jpg',
    '/images/tfdp-website-image-32.jpg',
    '/images/tfdp-website-image-33.jpg',
    '/images/tfdp-website-image-34.jpg',
    '/images/tfdp-website-image-35.jpg',
    '/images/tfdp-website-image-36.jpg',
    '/images/tfdp-website-image-37.jpg',
  ],
}
