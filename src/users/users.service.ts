import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Users } from './users.model';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '../common/config/config.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(Users)
    private readonly usersModel: typeof Users,
    private readonly configService: ConfigService,
  ) {}


  
async onModuleInit() {
    const adminExists = await this.usersModel.findOne({ where: { email: 'admin@gmail.com' } });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin0017', 10);

      await this.usersModel.create({
        user_name: 'admin',
        email: 'admin@gmail.com',
        password: hashedPassword,
      } as any);

      console.log('✅ Default admin yaratildi: admin@gmail.com / Admin0017');
    } else {
      console.log('ℹ️ Admin allaqachon mavjud');
    }
  }

  // 🧩 Foydalanuvchini ro‘yxatdan o‘tkazish
  async create(createUserDto: CreateUserDto) {
    // Email bo‘yicha mavjud foydalanuvchini tekshiramiz
    const existingUser = await this.findByEmail(createUserDto.email);
    if (existingUser) {
      return { message: 'Bu email bilan foydalanuvchi allaqachon mavjud!' };
    }

    // Parolni shifrlaymiz
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Yangi foydalanuvchi yaratamiz
    const newUser = await this.usersModel.create({
      ...createUserDto,
      password: hashedPassword,
    } as any);

    // Tokenlar yaratamiz
    const accessToken = this.generateAccessToken({ email: newUser.email });
    const refreshToken = this.generateRefreshToken({ email: newUser.email });

    return { newUser, accessToken, refreshToken };
  }

  // 🧩 Barcha foydalanuvchilar
  async findAll() {
    return this.usersModel.findAll();
  }

  // 🧩 Bitta foydalanuvchi ID orqali
  async findOne(id: string) {
    return this.usersModel.findByPk(id);
  }

  // 🧩 Yangilash
  async update(id: string, updateUserDto: UpdateUserDto) {
    await this.usersModel.update(updateUserDto, { where: { id } });
    return this.findOne(id);
  }

  // 🧩 Email bo‘yicha topish
  async findByEmail(email: string) {
    return this.usersModel.findOne({ where: { email } });
  }

  // 🧩 Login funksiyasi
  async login(loginUserDto: LoginUserDto) {
    const user = await this.findByEmail(loginUserDto.email);
    if (!user) {
      return { message: 'Siz ro‘yxatdan o‘tmagansiz!' };
    }

    // Parolni tekshiramiz
    const isPasswordValid = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      return { message: 'Parol noto‘g‘ri!' };
    }

    // Tokenlar yaratish
    const accessToken = this.generateAccessToken({ email: user.email });
    const refreshToken = this.generateRefreshToken({ email: user.email });

    return { accessToken, refreshToken };
  }

  async remove(id: string) {
    return this.usersModel.destroy({ where: { id } });
  }

  // 🧩 Access token yaratish
  private generateAccessToken(data: object) {
    return jwt.sign(data, this.configService.get('JWT_ACCESS_SECRET'), {
      expiresIn: '1h',
    });
  }

  // 🧩 Refresh token yaratish
  private generateRefreshToken(data: object) {
    return jwt.sign(data, this.configService.get('JWT_REFRESH_SECRET'), {
      expiresIn: '8h',
    });
  }
}
