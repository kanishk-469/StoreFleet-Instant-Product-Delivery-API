import jwt from "jsonwebtoken";

const refreshTokenGenerator = (user) => {
  const accessToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    }
  );

  return accessToken;
};

export default refreshTokenGenerator;
