export interface UIStrings {
  nav: {
    home: string;
    posts: string;
    tags: string;
    about: string;
    archives: string;
    search: string;
  };
  post: {
    publishedAt: string;
    updatedAt: string;
    sharePostIntro: string;
    sharePostOn: string;
    sharePostViaEmail: string;
    tagLabel: string;
    backToTop: string;
    tableOfContents: string;
    zoomImage: string;
    imagePreview: string;
    closeImagePreview: string;
    goBack: string;
    editPage: string;
    previousPost: string;
    nextPost: string;
  };
  pagination: {
    prev: string;
    next: string;
    page: string;
    pageLabel: (page: number) => string;
    pagedLabel: (label: string, page: number) => string;
  };
  home: {
    socialLinks: string;
    featured: string;
    recentPosts: string;
    allPosts: string;
    heroTitle: string;
    rssFeed: string;
    defaultQuote: string;
    defaultQuoteSource: string;
  };
  footer: {
    copyright: string;
    allRightsReserved: string;
  };
  pages: {
    tagTitle: string;
    tagDesc: string;

    tagsTitle: string;
    tagsDesc: string;

    postsTitle: string;
    postsDesc: string;

    archivesTitle: string;
    archivesDesc: string;

    searchTitle: string;
    searchDesc: string;
  };
  a11y: {
    skipToContent: string;
    skipTableOfContents: string;
    openMenu: string;
    closeMenu: string;
    toggleTheme: string;
    searchPlaceholder: string;
    noResults: string;
    goToPreviousPage: string;
    goToNextPage: string;
  };
  sakana: {
    nextCharacter: string;
    autoMode: string;
    repository: string;
    hide: string;
    show: string;
  };
  notFound: {
    title: string;
    message: string;
    goHome: string;
    mascot: string;
  };
  ciallo: {
    pressSpaceAction: string;
    highScore: string;
    pressHint: string;
  };
}
