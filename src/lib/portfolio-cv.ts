import cvProject from "@/assets/cv-project.asset.json";
import cvProduct from "@/assets/cv-product.asset.json";
import cvSupport from "@/assets/cv-support.asset.json";
import type { CvLink, ProfileContent } from "./portfolio-content";

// The first three CVs are withdrawn: only documents supplied since then are offered.
const withdrawn = [cvProject.url, cvProduct.url, cvSupport.url];
export const availableCvs = (profile: ProfileContent): CvLink[] =>
  profile.cvs.filter((cv) => cv.url.trim() !== "" && !withdrawn.includes(cv.url));
