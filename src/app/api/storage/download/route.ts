import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2Configured } from "@/lib/storage";

/**
 * Generates a 7-day expiring signed GET URL for an untouched HD original print file in Cloudflare R2
 * with Content-Disposition: attachment so operators & vendors download the exact original bytes.
 */
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  const filename = req.nextUrl.searchParams.get("filename") || "FrameYourPics-HD-Print.jpg";

  if (!key) {
    return NextResponse.json({ error: "Missing storage key" }, { status: 400 });
  }

  if (!isR2Configured()) {
    return NextResponse.json({
      isMock: true,
      downloadUrl: null,
      key,
      filename,
    });
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
    },
  });

  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME || "frameyourpics-private",
    Key: key,
    ResponseContentDisposition: `attachment; filename="${safeFilename}"`,
  });

  const downloadUrl = await getSignedUrl(client, command, {
    expiresIn: 604800, // 7 days for vendor production
  });

  return NextResponse.json({
    isMock: false,
    downloadUrl,
    key,
    filename: safeFilename,
  });
}
