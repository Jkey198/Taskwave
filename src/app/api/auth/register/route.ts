import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { HttpError, parseBody, route } from "@/lib/api";
import { registerSchema } from "@/lib/validations";

export const POST = route(async (request) => {
  const { name, email, password } = await parseBody(request, registerSchema);

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new HttpError(409, "An account with that email already exists");

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name: name || email.split("@")[0],
      email,
      password: hashedPassword,
    },
  });

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
});
