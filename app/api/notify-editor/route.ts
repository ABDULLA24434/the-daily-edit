
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createClient } from "@/utils/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Verify the logged-in writer
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const articleId = body.articleId;

    if (typeof articleId !== "string" || !articleId.trim()) {
      return NextResponse.json(
        { error: "Invalid article ID." },
        { status: 400 }
      );
    }

    // Confirm this submitted article belongs to the logged-in writer
    const { data: article, error: articleError } = await supabase
      .from("articles")
      .select("id, title, excerpt, category, author_id, status")
      .eq("id", articleId)
      .eq("author_id", user.id)
      .eq("status", "submitted")
      .maybeSingle();

    if (articleError || !article) {
      return NextResponse.json(
        { error: "Submitted article not found." },
        { status: 404 }
      );
    }

    const emailUser = process.env.SMTP_USER;
    const emailPassword = process.env.SMTP_APP_PASSWORD;
    const editorEmail = process.env.EDITOR_EMAIL;
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://the-daily-edit-chi.vercel.app";

    if (!emailUser || !emailPassword || !editorEmail) {
      return NextResponse.json(
        { error: "Email settings are not configured on the server." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailPassword.replace(/\s/g, ""),
      },
    });

    const adminLink = `${siteUrl}/admin/articles/${article.id}`;

    await transporter.sendMail({
      from: `"THE DAILY EDIT" <${emailUser}>`,
      to: editorEmail,
      subject: `New Article Submitted for Review: ${article.title}`,
      text: `
A writer has submitted a new article for review.

Article: ${article.title}
Category: ${article.category || "Not specified"}
Writer Email: ${user.email || "Not available"}

Summary:
${article.excerpt || "No summary provided"}

Review this article in the Admin Dashboard:
${adminLink}

THE DAILY EDIT Editorial Team
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Editor notification email sent.",
    });
  } catch (error) {
    console.error("Editor notification error:", error);

    return NextResponse.json(
      { error: "Unable to send the editor notification email." },
      { status: 500 }
    );
  }
}
