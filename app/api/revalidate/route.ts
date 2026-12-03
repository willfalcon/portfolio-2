import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // TODO: Implement revalidation logic
  res.status(200).json({ message: "Revalidation endpoint" });
}
