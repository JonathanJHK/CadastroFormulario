import { User, UserRole } from 'src/user/user.entity';

export class UserRegisterDto {
  username: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  company: string;
  role: UserRole;

  static toEntity(userRegister: UserRegisterDto): User {
    return new User(
      userRegister.username,
      userRegister.name,
      userRegister.phone,
      userRegister.email,
      userRegister.password,
      userRegister.company,
      userRegister.role
    );
  }
}

export class RegisterUserDto {
  username: string;
  name: string;
  phone: string;
  company: string;
  email: string;
  password: string;
}
