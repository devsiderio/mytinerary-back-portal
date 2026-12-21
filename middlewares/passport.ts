import User from "../models/User.js";
import passport from "passport";
import {
  Strategy as JwtStrategy,
  ExtractJwt,
  type VerifiedCallback,
} from "passport-jwt";
import { SECRET_KEY } from "../config/env.js";

passport.use(
  "jwt",
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: SECRET_KEY,
    },
    async (jwt_payload: { mail?: string }, done: VerifiedCallback) => {
      try {
        const user = await User.findOne(
          { mail: jwt_payload.mail },
          "-__v -password"
        );
        if (user) {
          return done(null, user);
        }
        return done(null, false);
      } catch (error) {
        return done(error as Error, false);
      }
    }
  )
);

export default passport;
