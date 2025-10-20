// app/api/tasks/route.js
import { NextResponse } from 'next/server';
//import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import clientPromise from '../../../../lib/config/db';

// GET - Fetch all tasks
export async function GET(request) {
  try {
    const client = await clientPromise;
    const db = client.db('routineTracker');
    
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const date = searchParams.get('date');
    
    let query = {};
    if (category) query.category = category;
    if (date) query.date = date;
    
    const tasks = await db
      .collection('tasks')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    
    return NextResponse.json({ success: true, data: tasks });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new task
export async function POST(request) {
  try {
    const client = await clientPromise;
    const db = client.db('routineTracker');
    
    const body = await request.json();
    const { title, description, category, date } = body;
    
    if (!title || !category || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const newTask = {
      title,
      description: description || '',
      category,
      date,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const result = await db.collection('tasks').insertOne(newTask);
    
    return NextResponse.json({
      success: true,
      data: { ...newTask, _id: result.insertedId }
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update a task (toggle complete/incomplete or edit)
export async function PUT(request) {
  try {
    const client = await clientPromise;
    const db = client.db('routineTracker');
    
    const body = await request.json();
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Task ID is required' },
        { status: 400 }
      );
    }
    
    const result = await db.collection('tasks').updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          ...updateData,
          updatedAt: new Date() 
        } 
      }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete a task
export async function DELETE(request) {
  try {
    const client = await clientPromise;
    const db = client.db('routineTracker');
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Task ID is required' },
        { status: 400 }
      );
    }
    
    const result = await db.collection('tasks').deleteOne({
      _id: new ObjectId(id)
    });
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}