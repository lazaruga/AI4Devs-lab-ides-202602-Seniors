import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createCandidate = async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const { firstName, lastName, email, phone, address, education, workExperience } = req.body;
  const cvFilePath = req.file ? req.file.filename : undefined;

  try {
    const existing = await prisma.candidate.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ message: 'Ya existe un candidato con ese correo electrónico.' });
      return;
    }

    const candidate = await prisma.candidate.create({
      data: {
        firstName,
        lastName,
        email,
        phone: phone || null,
        address: address || null,
        education: education || null,
        workExperience: workExperience || null,
        cvFilePath: cvFilePath || null,
      },
    });

    res.status(201).json({
      message: 'Candidato añadido exitosamente al sistema.',
      candidate,
    });
  } catch (error) {
    console.error('Error al crear candidato:', error);
    res.status(500).json({ message: 'Error interno del servidor. Por favor, inténtelo de nuevo.' });
  }
};

export const getCandidates = async (_req: Request, res: Response): Promise<void> => {
  try {
    const candidates = await prisma.candidate.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json(candidates);
  } catch (error) {
    console.error('Error al obtener candidatos:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

export const deleteCandidate = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ message: 'ID de candidato no válido.' });
    return;
  }
  try {
    await prisma.candidate.delete({ where: { id } });
    res.status(200).json({ message: 'Candidato eliminado correctamente.' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      res.status(404).json({ message: 'Candidato no encontrado.' });
    } else {
      console.error('Error al eliminar candidato:', error);
      res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
};
