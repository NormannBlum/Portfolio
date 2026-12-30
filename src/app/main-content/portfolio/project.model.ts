/** A project in the portfolio. */
export interface Project {
  title: string;
  skills: string;
  /** Translation key of the description. */
  description: string;
  /** Path of the preview image. */
  image: string;
  /** Address of the live version. */
  link: string;
  github: string;
}
