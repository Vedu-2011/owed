// /data was linked from older pages and never existed. The downloads live on /research, so send people there.
import { redirect } from "next/navigation";

export default function DataPage(): never {
  redirect("/research");
}
