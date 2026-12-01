import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Situation } from "./Situation";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  // select: false -> a senha e a chave de recuperação nunca saem nas consultas por padrão
  @Column({ type: "varchar", length: 255, nullable: true, select: false })
  password!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true, select: false })
  recoverPassword!: string | null;

  @Column({ type: "int", nullable: true })
  situationId!: number;

  @ManyToOne(() => Situation, (situation) => situation.users)
  @JoinColumn({ name: "situationId" })
  situation!: Situation;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
