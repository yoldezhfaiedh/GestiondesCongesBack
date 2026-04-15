import { Injectable } from '@nestjs/common';
import { newPasswordDTO } from './dto/newPassword.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDocument } from 'src/users/models/users.models';
import { UsersService } from 'src/users/users.service';


@Injectable()
export class PasswordService {
    /**constructor(
            private readonly userModel: Model<UserDocument>, private userService: UsersService,
          ) {}

    async create(body: any): Promise<UserDocument> {
        const newPassword = new this.userModel(body);
        return newPassword.save();
    }

    async findOne(data: any): Promise<UserDocument | null> {
        return this.userModel.findOne(data).exec();
    }
   
    */
}
