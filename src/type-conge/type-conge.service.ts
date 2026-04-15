import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TypeModel, TypeCongeDocument } from './models/TypeConge.model';
import { TypeDto } from './Dto/TypeConge.dto';

@Injectable()
export class TypeCongeService {
  constructor(
    @InjectModel('TypeConge') private readonly TypeModel: Model<TypeCongeDocument>,  ) {}

  // async createType(Nom: string): Promise<TypeDto> {
  //   const newType = await this.TypeModel.create({ Nom });
  //   return newType.toObject();
  // }
  async createTypeConge(Nom: string): Promise<TypeCongeDocument> {
    const typeConge = new this.TypeModel({ Nom });
    return await typeConge.save();
  }
  async getAllTypeConge(): Promise<TypeCongeDocument[]> {
    return this.TypeModel.find().exec();
}
  async findTypeCongeById(id: string): Promise<TypeCongeDocument> {
    return this.TypeModel.findById(id).exec();}

    async findTypeCongeByNom(Nom: string): Promise<TypeCongeDocument> {
      return this.TypeModel.findOne({Nom}).exec();
  }
  async deleteTypeConge(  Nom: string): Promise<void> {
    const result = await this.TypeModel.deleteOne({Nom}).exec();
    
  }
  async findbynom(Nom: string) {
    return  this.TypeModel.findOne({Nom}).exec()}
        }     
  
