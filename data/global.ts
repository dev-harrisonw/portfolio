type Route = {
  title: string,
  path: string
}

type FooterCol = {
  title: string,
  links: {
    name: string,
    link: string,
    icon?: string,
    leavesWebsite: boolean
  }[]
}

type Footer = {
  columns: FooterCol[]
  support: {
    buymeacoffee: string
    paypal: string
    message: string
  }
};

/**
 * Turn on once the first post is published in the admin CMS. Until then the blog stays out of the menus,
 * so visitors don't land on an empty page.
 */
export const blogEnabled = false;

export const routes: Route[] = [
  { title: "Home", path: "/" },
  { title: "Projects", path: "/projects" },
  ...(blogEnabled ? [{ title: "Blog", path: "/blog" }] : []),
  { title: "Hire", path: "/hire" },
];


export const footer: Footer = {
  columns: [
    {
      title: "Pages",
      links: [
        {
          name: "Home",
          link: "/",
          leavesWebsite: false,
        },
        {
          name: "Projects",
          link: "/projects",
          leavesWebsite: false,
        },
        {
          name: "Designs",
          link: "/designs",
          leavesWebsite: false,
        },
        ...(blogEnabled ? [{ name: "Blog", link: "/blog", leavesWebsite: false }] : []),
        {
          name: "Hire",
          link: "/hire",
          leavesWebsite: false,
        },
      ],
    },
    {
      title: "Social",
      links: [
        {
          name: "GitHub",
          link: "https://github.com/dev-harrisonw",
          icon: "/static/icons/github-f.svg",
          leavesWebsite: true,
        },
        {
          name: "LinkedIn",
          link: "https://www.linkedin.com/in/harrison-w-1413b41b7/",
          icon: "/static/icons/linkedin-f.svg",
          leavesWebsite: true,
        },
        {
          name: "Email",
          link: "mailto:me@harrisonwarburton.com",
          icon: "/static/icons/mail-f.svg",
          leavesWebsite: true,
        },
      ],
    },
  ],
  support: {
    buymeacoffee: "harrisonw",
    paypal: "harrisonw",
    message: "I appreciate your support very much! 💙",
  },
};
