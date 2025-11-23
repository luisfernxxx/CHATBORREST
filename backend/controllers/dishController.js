import Dish from '../models/Dish.js';

/**
 * Obtener todos los platos
 */
export const getAllDishes = async (req, res) => {
  try {
    const { category, available } = req.query;
    
    let filter = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (available !== undefined) {
      filter.available = available === 'true';
    }

    const dishes = await Dish.find(filter).sort({ category: 1, name: 1 });
    
    res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener los platos',
      error: error.message,
    });
  }
};

/**
 * Obtener un plato por ID
 */
export const getDishById = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    
    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Plato no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: dish,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el plato',
      error: error.message,
    });
  }
};

/**
 * Crear un nuevo plato
 */
export const createDish = async (req, res) => {
  try {
    const dish = await Dish.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Plato creado exitosamente',
      data: dish,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al crear el plato',
      error: error.message,
    });
  }
};

/**
 * Actualizar un plato
 */
export const updateDish = async (req, res) => {
  try {
    const dish = await Dish.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Plato no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plato actualizado exitosamente',
      data: dish,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al actualizar el plato',
      error: error.message,
    });
  }
};

/**
 * Actualizar disponibilidad de un plato
 */
export const updateDishAvailability = async (req, res) => {
  try {
    const { available } = req.body;
    
    if (typeof available !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'El campo "available" debe ser un boolean',
      });
    }

    const dish = await Dish.findByIdAndUpdate(
      req.params.id,
      { available },
      { new: true, runValidators: true }
    );

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Plato no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: `Plato marcado como ${available ? 'disponible' : 'no disponible'}`,
      data: dish,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al actualizar disponibilidad',
      error: error.message,
    });
  }
};

/**
 * Eliminar un plato
 */
export const deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findByIdAndDelete(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Plato no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plato eliminado exitosamente',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el plato',
      error: error.message,
    });
  }
};
