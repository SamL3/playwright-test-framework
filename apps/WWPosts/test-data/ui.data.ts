/** Expected fixed content of the home page. */
export const HomePageData = {
  // Only the fixed content: the posts and activity cards are live, so their names are left out.
  globeSnapshot: `
    - region "WWPosts globe":
      - heading "World Wide Posts" [level=1]
      - heading "Where everyone gets the memo." [level=3]
      - paragraph: Out of social media, not out of the loop.
      - link "About":
        - /url: https://wwposts.com/about
      - group "Globe controls":
        - switch "Auto-rotate" [checked]
        - text: Auto-rotate Turn off to pause the globe.
        - switch "Show Pin Ads" [checked]
        - text: /Show Pin Ads Turn off to hide ad pins for \\d+ seconds\\./
        - switch "Full Screen"
        - text: Full Screen Hide navigation and footer for an immersive view.
      - region "Explore posts on the globe"
      - region "Recent activity"
  `,
};
