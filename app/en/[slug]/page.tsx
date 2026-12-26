import { notFound } from "next/navigation";
import { landingBySlug, landingMeta, landingPages } from "../../../lib/landing";
import LandingPage from "../../landing-page";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return landingPages.filter(p => p.lang === "en").map(({ slug }) => ({ slug })); }
async function getPage({ params }: Props) { const { slug } = await params; return landingBySlug(slug, "en") ?? notFound(); }
export async function generateMetadata(props: Props) { return landingMeta(await getPage(props)); }
export default async function EnglishPage(props: Props) { return <LandingPage page={await getPage(props)}/>; }
